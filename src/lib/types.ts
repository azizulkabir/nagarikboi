import type { Timestamp } from "firebase/firestore";

export type Role = "member" | "admin" | "superadmin";

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  district: string;
  area: string;
  address: string;
  role: Role;
  isContributor: boolean;
  contributorUsername: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Category {
  id: string;
  name: string;
  order: number;
}

export type BookStatus = "available" | "with_reader";

export interface Book {
  id: string;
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
  /** library = uploaded by an admin, contributor = a member's own book */
  ownerType: "library" | "contributor";
  ownerId: string;
  ownerName: string;
  ownerUsername: string;
  hidden: boolean;
  status: BookStatus;
  holderId: string;
  holderName: string;
  holderArea: string;
  holdSince: Timestamp | null;
  holdUntil: Timestamp | null;
  extensions: number;
  pendingRequestId: string;
  pendingRequesterId: string;
  pendingRequesterName: string;
  timesCollected: number;
  searchText: string;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type RequestStatus = "pending" | "handed_over" | "extended" | "declined" | "cancelled";

export interface ReadRequest {
  id: string;
  bookId: string;
  bookTitle: string;
  bookCover: string;
  bookOwnerType: "library" | "contributor";
  fromShelf: boolean;
  requesterId: string;
  requesterName: string;
  requesterPhone: string;
  requesterArea: string;
  holderId: string;
  holderName: string;
  status: RequestStatus;
  createdAt?: Timestamp;
  respondedAt?: Timestamp;
}

export interface Contributor {
  username: string;
  uid: string;
  name: string;
  area: string;
  createdAt?: Timestamp;
}
