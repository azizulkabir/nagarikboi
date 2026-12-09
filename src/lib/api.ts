"use client";

import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, onSnapshot, orderBy, query,
  runTransaction, serverTimestamp, setDoc, Timestamp, updateDoc, where, writeBatch,
  type DocumentData, type QueryConstraint, type Unsubscribe,
} from "firebase/firestore";
import { auth, db } from "./firebase";
import { EXTEND_DAYS, HOLD_DAYS, MAX_EXTENSIONS, cloudinaryConfig } from "./config";
import { buildSearchText, normalise } from "./format";
import { tr } from "./i18n";
import type { Book, Category, Contributor, ReadRequest, Role, UserProfile } from "./types";

const DAY = 86_400_000;

function withId<T>(id: string, data: DocumentData): T {
  return { id, ...data } as T;
}

/* ------------------------------ Profiles ------------------------------ */

export function profileRef(uid: string) {
  return doc(db(), "users", uid);
}

export async function createProfile(uid: string, data: { name: string; email: string }) {
  const ref = profileRef(uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return;
  await setDoc(ref, {
    uid,
    name: data.name.trim().slice(0, 100),
    email: data.email,
    phone: "",
    district: "",
    area: "",
    address: "",
    role: "member",
    isContributor: false,
    contributorUsername: "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateProfile(
  uid: string,
  data: Pick<UserProfile, "name" | "phone" | "district" | "area" | "address">,
) {
  await updateDoc(profileRef(uid), {
    name: data.name.trim().slice(0, 100),
    phone: data.phone.trim().slice(0, 30),
    district: data.district.trim().slice(0, 80),
    area: data.area.trim().slice(0, 120),
    address: data.address.trim().slice(0, 300),
    updatedAt: serverTimestamp(),
  });
}

export function profileComplete(p: UserProfile | null): boolean {
  return Boolean(p && p.name && p.phone && p.district && p.area);
}

export function areaLabel(p: Pick<UserProfile, "area" | "district">): string {
  return [p.area, p.district].filter(Boolean).join(", ");
}

/** Becomes a contributor with a unique public username. */
export async function becomeContributor(profile: UserProfile, rawUsername: string) {
  const username = normalise(rawUsername).replace(/[^a-z0-9_]/g, "");
  if (username.length < 3 || username.length > 30) {
    throw new Error(tr("ইউজারনেম ৩–৩০ অক্ষরের হতে হবে (ইংরেজি ছোট হাতের অক্ষর, সংখ্যা বা _)।", "Username must be 3–30 characters (lowercase English letters, numbers or _)."));
  }
  const userRef = profileRef(profile.uid);
  const nameRef = doc(db(), "contributors", username);
  await runTransaction(db(), async (tx) => {
    const existing = await tx.get(nameRef);
    if (existing.exists()) throw new Error(tr("এই ইউজারনেমটি আগেই নেওয়া হয়েছে। অন্য একটি দিন।", "That username is taken. Please choose another."));
    tx.set(nameRef, {
      username,
      uid: profile.uid,
      name: profile.name,
      area: areaLabel(profile),
      createdAt: serverTimestamp(),
    });
    tx.update(userRef, {
      isContributor: true,
      contributorUsername: username,
      updatedAt: serverTimestamp(),
    });
  });
  return username;
}

export async function listContributors(): Promise<Contributor[]> {
  const snap = await getDocs(collection(db(), "contributors"));
  return snap.docs.map((d) => d.data() as Contributor);
}

/* ----------------------------- Super admin ---------------------------- */

export async function superAdminExists(): Promise<boolean> {
  const snap = await getDoc(doc(db(), "config", "superadmin"));
  return snap.exists();
}

/** One-time claim: the first signed-in user to call this becomes super admin. */
export async function claimSuperAdmin(uid: string, code: string) {
  const batch = writeBatch(db());
  batch.set(doc(db(), "config", "superadmin"), { uid, claimedAt: serverTimestamp(), code: code.trim().toUpperCase() });
  batch.update(profileRef(uid), { role: "superadmin", updatedAt: serverTimestamp() });
  await batch.commit();
}

export async function listUsers(): Promise<UserProfile[]> {
  const snap = await getDocs(collection(db(), "users"));
  return snap.docs.map((d) => d.data() as UserProfile);
}

export async function setUserRole(uid: string, role: Exclude<Role, "superadmin">) {
  await updateDoc(profileRef(uid), { role, updatedAt: serverTimestamp() });
}

/* ------------------------------ Categories ---------------------------- */

export async function listCategories(): Promise<Category[]> {
  const snap = await getDocs(query(collection(db(), "categories"), orderBy("order", "asc")));
  return snap.docs.map((d) => withId<Category>(d.id, d.data()));
}

export async function saveCategory(cat: { id?: string; name: string; order: number }) {
  const data = { name: cat.name.trim().slice(0, 80), order: cat.order, updatedAt: serverTimestamp() };
  if (cat.id) await updateDoc(doc(db(), "categories", cat.id), data);
  else return (await addDoc(collection(db(), "categories"), { ...data, createdAt: serverTimestamp() })).id;
  return cat.id;
}

export async function deleteCategory(id: string) {
  await deleteDoc(doc(db(), "categories", id));
}

/* -------------------------------- Books ------------------------------- */

export interface BookInput {
  title: string;
  author: string;
  categoryId: string;
  categoryName: string;
  publishedYear: number | null;
  publisher: string;
  language: string;
  pages: number | null;
  isbn: string;
  description: string;
  coverUrl: string;
}

function cleanBookInput(input: BookInput) {
  const data = {
    title: input.title.trim().slice(0, 200),
    author: input.author.trim().slice(0, 200),
    categoryId: input.categoryId,
    categoryName: input.categoryName,
    publishedYear: input.publishedYear,
    publisher: input.publisher.trim().slice(0, 200),
    language: input.language.trim().slice(0, 40),
    pages: input.pages,
    isbn: input.isbn.trim().slice(0, 40),
    description: input.description.trim().slice(0, 3000),
    coverUrl: input.coverUrl,
  };
  return {
    ...data,
    searchText: buildSearchText([data.title, data.author, data.publisher, data.categoryName, data.publishedYear, data.isbn]),
  };
}

/**
 * Creates a book. Library books are uploaded by admins and start with the
 * uploading admin as holder; contributor books start with the contributor.
 */
export async function createBook(input: BookInput, owner: UserProfile, ownerType: "library" | "contributor") {
  const ownerName = ownerType === "library" ? "নাগরিক বই লাইব্রেরি" : owner.name;
  const ref = await addDoc(collection(db(), "books"), {
    ...cleanBookInput(input),
    ownerType,
    ownerId: owner.uid,
    ownerName,
    ownerUsername: ownerType === "contributor" ? owner.contributorUsername : "",
    hidden: false,
    status: "available",
    holderId: owner.uid,
    holderName: ownerName,
    holderArea: [owner.area, owner.district].filter(Boolean).join(", "),
    holdSince: null,
    holdUntil: null,
    extensions: 0,
    pendingRequestId: "",
    pendingRequesterId: "",
    pendingRequesterName: "",
    timesCollected: 0,
    createdBy: owner.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateBook(id: string, input: BookInput) {
  await updateDoc(doc(db(), "books", id), { ...cleanBookInput(input), updatedAt: serverTimestamp() });
}

export async function setBookHidden(id: string, hidden: boolean) {
  await updateDoc(doc(db(), "books", id), { hidden, updatedAt: serverTimestamp() });
}

export async function deleteBook(id: string) {
  await deleteDoc(doc(db(), "books", id));
}

/** Admin: put a book back on the shelf (available, held by its owner). */
export async function adminResetBook(book: Book) {
  await updateDoc(doc(db(), "books", book.id), {
    status: "available",
    holderId: book.ownerId,
    holderName: book.ownerName,
    holdSince: null,
    holdUntil: null,
    extensions: 0,
    pendingRequestId: "",
    pendingRequesterId: "",
    pendingRequesterName: "",
    updatedAt: serverTimestamp(),
  });
}

export async function getBook(id: string): Promise<Book | null> {
  const snap = await getDoc(doc(db(), "books", id));
  return snap.exists() ? withId<Book>(snap.id, snap.data()) : null;
}

export function watchBook(id: string, cb: (b: Book | null) => void): Unsubscribe {
  return onSnapshot(doc(db(), "books", id), (snap) =>
    cb(snap.exists() ? withId<Book>(snap.id, snap.data()) : null),
  );
}

export async function listBooks(...constraints: QueryConstraint[]): Promise<Book[]> {
  const snap = await getDocs(query(collection(db(), "books"), ...constraints));
  return snap.docs.map((d) => withId<Book>(d.id, d.data()));
}

export function watchBooks(constraints: QueryConstraint[], cb: (books: Book[]) => void): Unsubscribe {
  return onSnapshot(query(collection(db(), "books"), ...constraints), (snap) =>
    cb(snap.docs.map((d) => withId<Book>(d.id, d.data()))),
  );
}

export const publicBooks = () => listBooks(where("hidden", "==", false));

/* ------------------------- Collecting & requests ---------------------- */

function addHistory(tx: { set: (ref: ReturnType<typeof doc>, data: DocumentData) => unknown }, bookId: string, entry: DocumentData) {
  tx.set(doc(collection(db(), "books", bookId, "history")), { ...entry, at: serverTimestamp() });
}

/**
 * "সংগ্রহ করুন": ask for a book. If the book is on the shelf (available) the
 * request goes to its current keeper straight away. If another reader has it,
 * a request is allowed only after their HOLD_DAYS period is over.
 */
export async function requestBook(book: Book, me: UserProfile) {
  const bookRef = doc(db(), "books", book.id);
  const reqRef = doc(collection(db(), "requests"));
  await runTransaction(db(), async (tx) => {
    const snap = await tx.get(bookRef);
    if (!snap.exists()) throw new Error(tr("বইটি খুঁজে পাওয়া যায়নি।", "Book not found."));
    const cur = snap.data() as Book;
    if (cur.hidden) throw new Error(tr("বইটি এখন পাওয়া যাচ্ছে না।", "This book is not available right now."));
    if (cur.holderId === me.uid) throw new Error(tr("বইটি আপনার কাছেই আছে।", "You already have this book."));
    if (cur.pendingRequestId) throw new Error(tr("এই বইয়ের জন্য অন্য একজনের অনুরোধ অপেক্ষায় আছে।", "Someone else's request for this book is already waiting."));
    if (cur.status === "with_reader" && (!cur.holdUntil || cur.holdUntil.toMillis() > Date.now())) {
      throw new Error(tr("বর্তমান পাঠকের নির্ধারিত সময় এখনো শেষ হয়নি।", "The current reader's time with this book has not ended yet."));
    }
    tx.set(reqRef, {
      bookId: book.id,
      bookTitle: cur.title,
      bookCover: cur.coverUrl,
      bookOwnerType: cur.ownerType,
      requesterId: me.uid,
      requesterName: me.name,
      requesterPhone: me.phone,
      requesterArea: areaLabel(me),
      holderId: cur.holderId,
      holderName: cur.holderName,
      fromArea: cur.holderArea ?? "",
      fromShelf: cur.status === "available",
      status: "pending",
      createdAt: serverTimestamp(),
    });
    tx.update(bookRef, {
      pendingRequestId: reqRef.id,
      pendingRequesterId: me.uid,
      pendingRequesterName: me.name,
      updatedAt: serverTimestamp(),
    });
    // The handover PIN is made on the requester's device and kept where only
    // they can read it, so the keeper can confirm the handover only with it.
    tx.set(pinRef(reqRef.id), { pin: newPin() });
    addHistory(tx, book.id, { type: "requested", userId: me.uid, userName: me.name });
  });
}

/* ------------------------- Handover PIN ------------------------------- */

function pinRef(requestId: string) {
  return doc(db(), "requests", requestId, "private", "pin");
}

function newPin(): string {
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000;
  return String(n).padStart(6, "0");
}

/** Short, readable transaction ID for a request. */
export function txnCode(requestId: string): string {
  return `NB-${requestId.slice(0, 8).toUpperCase()}`;
}

/** The requester's own handover PIN (made now if an older request has none). */
export async function getMyPin(req: ReadRequest): Promise<string> {
  const ref = pinRef(req.id);
  const snap = await getDoc(ref);
  if (snap.exists()) return String(snap.data().pin);
  const pin = newPin();
  await setDoc(ref, { pin });
  return pin;
}

export function watchRequest(id: string, cb: (r: ReadRequest | null) => void): Unsubscribe {
  return onSnapshot(doc(db(), "requests", id), (snap) => cb(snap.exists() ? withId<ReadRequest>(snap.id, snap.data()) : null), () => cb(null));
}

/** Keeper (or an admin for library books) accepts; the requester then sees their PIN. */
export async function acceptRequest(req: ReadRequest) {
  const snap = await getDoc(doc(db(), "books", req.bookId));
  const book = snap.data() as Book | undefined;
  if (!book || book.pendingRequestId !== req.id) throw new Error(tr("এই অনুরোধটি আর সক্রিয় নেই।", "This request is no longer active."));
  await updateDoc(doc(db(), "requests", req.id), { status: "accepted", acceptedAt: serverTimestamp() });
}

/**
 * Keeper turns a request down and says why. A waiting request for a book that
 * is with a reader can't be declined (the reader passes it on or extends once),
 * but an accepted request can be, for example when the reader never came.
 */
export async function declineRequest(req: ReadRequest, reason: string, me: UserProfile) {
  const why = reason.trim();
  if (why.length < 3) throw new Error(tr("ফিরিয়ে দেওয়ার কারণ লিখুন।", "Please write the reason for declining."));
  const bookRef = doc(db(), "books", req.bookId);
  const reqRef = doc(db(), "requests", req.id);
  await runTransaction(db(), async (tx) => {
    const snap = await tx.get(bookRef);
    const book = snap.data() as Book | undefined;
    if (book && book.status !== "available" && req.status === "pending") {
      throw new Error(tr("পাঠকের কাছে থাকা বইয়ের অনুরোধ ফিরিয়ে দেওয়া যায় না। বইটি দিন অথবা সময় বাড়ান।", "A request for a book with a reader can't be declined. Hand it over or extend your time."));
    }
    tx.update(reqRef, {
      status: "declined",
      respondedAt: serverTimestamp(),
      declineReason: why.slice(0, 500),
      declinedBy: me.uid,
      declinedByName: me.name,
    });
    if (book && book.pendingRequestId === req.id) {
      tx.update(bookRef, { pendingRequestId: "", pendingRequesterId: "", pendingRequesterName: "", updatedAt: serverTimestamp() });
    }
  });
}

/**
 * Keeper confirms the handover with the PIN the requester gives them on
 * receiving the book; the requester's 90 days start. The rules check the PIN.
 */
export async function handOver(req: ReadRequest, pin: string) {
  const code = pin.replace(/\D/g, "");
  if (code.length !== 6) throw new Error(tr("পাঠকের ৬ সংখ্যার পিনটি লিখুন।", "Enter the reader's 6-digit PIN."));
  const me = auth().currentUser;
  if (!me) throw new Error(tr("লগইন করুন।", "Please log in."));
  const bookRef = doc(db(), "books", req.bookId);
  const reqRef = doc(db(), "requests", req.id);
  await runTransaction(db(), async (tx) => {
    const snap = await tx.get(bookRef);
    const book = snap.data() as Book | undefined;
    if (!book || book.pendingRequestId !== req.id) throw new Error(tr("এই অনুরোধটি আর সক্রিয় নেই।", "This request is no longer active."));
    const live = (await tx.get(reqRef)).data() as ReadRequest | undefined;
    if (live?.status !== "accepted") throw new Error(tr("আগে অনুরোধটি গ্রহণ করুন।", "Accept the request first."));
    tx.update(bookRef, {
      status: "with_reader",
      holderId: req.requesterId,
      holderName: req.requesterName,
      holderArea: req.requesterArea,
      holdSince: serverTimestamp(),
      holdUntil: Timestamp.fromMillis(Date.now() + HOLD_DAYS * DAY),
      extensions: 0,
      pendingRequestId: "",
      pendingRequesterId: "",
      pendingRequesterName: "",
      timesCollected: (book.timesCollected ?? 0) + 1,
      updatedAt: serverTimestamp(),
    });
    tx.update(reqRef, { status: "handed_over", respondedAt: serverTimestamp(), pinEntered: code, handedOverBy: me.uid });
    addHistory(tx, req.bookId, { type: "handed_over", userId: req.requesterId, userName: req.requesterName, area: req.requesterArea });
  }).catch((e) => {
    if ((e as { code?: string })?.code === "permission-denied") {
      throw new Error(tr("পিন মেলেনি। বই হাতে পাওয়ার পর পাঠক যে পিন দেবেন, সেটি লিখুন।", "The PIN doesn't match. Enter the PIN the reader gives you after receiving the book."));
    }
    throw e;
  });
}

/** Holder keeps the book EXTEND_DAYS more days instead of handing it over. */
export async function extendHold(req: ReadRequest) {
  const bookRef = doc(db(), "books", req.bookId);
  const reqRef = doc(db(), "requests", req.id);
  await runTransaction(db(), async (tx) => {
    const snap = await tx.get(bookRef);
    const book = snap.data() as Book | undefined;
    if (!book || book.pendingRequestId !== req.id) throw new Error(tr("এই অনুরোধটি আর সক্রিয় নেই।", "This request is no longer active."));
    if (book.status !== "with_reader") throw new Error(tr("শুধু পাঠকের কাছে থাকা বইয়ের সময় বাড়ানো যায়।", "Only a book with a reader can be extended."));
    if ((book.extensions ?? 0) >= MAX_EXTENSIONS) {
      throw new Error(tr("সময় আগেই একবার বাড়ানো হয়েছে। এবার বইটি পরের পাঠককে দিতে হবে।", "The time was already extended once. Please pass the book to the next reader."));
    }
    tx.update(bookRef, {
      holdUntil: Timestamp.fromMillis(Date.now() + EXTEND_DAYS * DAY),
      extensions: (book.extensions ?? 0) + 1,
      pendingRequestId: "",
      pendingRequesterId: "",
      pendingRequesterName: "",
      updatedAt: serverTimestamp(),
    });
    tx.update(reqRef, { status: "extended", respondedAt: serverTimestamp() });
    addHistory(tx, req.bookId, { type: "extended", userId: book.holderId, userName: book.holderName });
  });
}

/** Requester withdraws their own pending request. */
export async function cancelRequest(req: ReadRequest) {
  const bookRef = doc(db(), "books", req.bookId);
  const reqRef = doc(db(), "requests", req.id);
  await runTransaction(db(), async (tx) => {
    const snap = await tx.get(bookRef);
    const book = snap.data() as Book | undefined;
    tx.update(reqRef, { status: "cancelled", respondedAt: serverTimestamp() });
    if (book && book.pendingRequestId === req.id) {
      tx.update(bookRef, {
        pendingRequestId: "",
        pendingRequesterId: "",
        pendingRequesterName: "",
        updatedAt: serverTimestamp(),
      });
    }
  });
}

export function watchRequests(field: "holderId" | "requesterId", uid: string, cb: (r: ReadRequest[]) => void): Unsubscribe {
  return onSnapshot(query(collection(db(), "requests"), where(field, "==", uid)), (snap) =>
    cb(
      snap.docs
        .map((d) => withId<ReadRequest>(d.id, d.data()))
        .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)),
    ),
  );
}

/** Admins: requests that still need someone to act (waiting or accepted). */
export function watchOpenRequests(cb: (r: ReadRequest[]) => void): Unsubscribe {
  return onSnapshot(query(collection(db(), "requests"), where("status", "in", ["pending", "accepted"])),
    (snap) => cb(snap.docs.map((d) => withId<ReadRequest>(d.id, d.data()))), () => cb([]));
}

export async function listAllRequests(): Promise<ReadRequest[]> {
  const snap = await getDocs(collection(db(), "requests"));
  return snap.docs
    .map((d) => withId<ReadRequest>(d.id, d.data()))
    .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
}

export interface HistoryEntry {
  id: string;
  type: "collected" | "requested" | "handed_over" | "extended";
  userName: string;
  area?: string;
  at?: Timestamp;
}

export async function bookHistory(bookId: string): Promise<HistoryEntry[]> {
  const snap = await getDocs(query(collection(db(), "books", bookId, "history"), orderBy("at", "desc")));
  return snap.docs.map((d) => withId<HistoryEntry>(d.id, d.data()));
}

/* ------------------------ Cover images (Cloudinary) ------------------- */

/** Shrinks a photo to at most `max` px on the long side and re-encodes it as WebP/JPEG. */
async function shrinkImage(file: File, max = 900): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const toBlob = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));
  const webp = await toBlob("image/webp");
  if (webp && webp.type === "image/webp") return webp;
  const jpeg = await toBlob("image/jpeg");
  if (!jpeg) throw new Error(tr("ছবিটি প্রসেস করা যায়নি।", "Could not process the image."));
  return jpeg;
}

export async function uploadCover(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error(tr("শুধু ছবি আপলোড করা যাবে।", "Only images can be uploaded."));
  if (file.size > 15 * 1024 * 1024) throw new Error(tr("ছবির সাইজ ১৫ MB-এর কম হতে হবে।", "The image must be smaller than 15 MB."));
  if (!auth().currentUser) throw new Error(tr("ছবি আপলোড করতে লগইন করুন।", "Please log in to upload images."));
  const blob = await shrinkImage(file);
  const body = new FormData();
  body.append("file", blob, blob.type === "image/webp" ? "cover.webp" : "cover.jpg");
  body.append("upload_preset", cloudinaryConfig.uploadPreset);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/image/upload`, {
    method: "POST",
    body,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || typeof json.secure_url !== "string") {
    throw new Error(json?.error?.message ?? tr("ছবি আপলোড করা যায়নি।", "Could not upload the image."));
  }
  return json.secure_url as string;
}

/** Smaller, auto-format Cloudinary delivery URL for cards. */
export function coverThumb(url: string, width = 400): string {
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width}/`);
}

/* ---------------------------- Site settings -------------------------- */

export interface SiteSettings { faviconUrl: string }

export async function getSiteSettings(): Promise<SiteSettings> {
  const snap = await getDoc(doc(db(), "config", "site"));
  const data = snap.exists() ? snap.data() : {};
  return { faviconUrl: typeof data.faviconUrl === "string" ? data.faviconUrl : "" };
}

/** Super admin only. An empty URL restores the built-in logo. */
export async function saveFavicon(url: string) {
  const user = auth().currentUser;
  if (!user) throw new Error(tr("লগইন করুন।", "Please log in."));
  await setDoc(doc(db(), "config", "site"), { faviconUrl: url, updatedAt: serverTimestamp(), updatedBy: user.uid });
}

/** Uploads a small logo file to Cloudinary as it is (SVG, PNG, ICO, JPG, WebP). */
export async function uploadSiteIcon(file: File): Promise<string> {
  const okType = file.type.startsWith("image/") || file.name.toLowerCase().endsWith(".ico");
  if (!okType) throw new Error(tr("শুধু ছবি আপলোড করা যাবে।", "Only images can be uploaded."));
  if (file.size > 2 * 1024 * 1024) throw new Error(tr("লোগোর সাইজ ২ MB-এর কম হতে হবে।", "The logo must be smaller than 2 MB."));
  if (!auth().currentUser) throw new Error(tr("ছবি আপলোড করতে লগইন করুন।", "Please log in to upload images."));
  const body = new FormData();
  body.append("file", file, file.name);
  body.append("upload_preset", cloudinaryConfig.uploadPreset);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/image/upload`, { method: "POST", body });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || typeof json.secure_url !== "string") {
    throw new Error(json?.error?.message ?? tr("ছবি আপলোড করা যায়নি।", "Could not upload the image."));
  }
  return json.secure_url as string;
}

/** Square, small PNG delivery URL for a favicon (SVG stays as it is). */
export function faviconHref(url: string): string {
  if (!url || url.toLowerCase().endsWith(".svg")) return url;
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  return url.replace("/upload/", "/upload/c_pad,w_96,h_96,b_transparent,f_png/");
}
