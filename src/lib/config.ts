// Public client configuration. These values are not secrets: the Firebase web
// config and a Cloudinary *unsigned* upload preset are designed to be shipped
// to the browser. Data access is controlled by firebase/firestore.rules.
export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "AIzaSyCB9YFlwkK__0RyvdakBGbQ9Mlr3avbOjU",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "nagarikboi.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "nagarikboi",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "nagarikboi.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "794763188186",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "1:794763188186:web:26bcb3b5822b7c52e252e3",
};

/** Cloudinary account and unsigned upload preset used for book covers. */
export const cloudinaryConfig = {
  cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "c3kh8vgk",
  uploadPreset: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? "nagarikboi_covers",
};

/** Library lending rules, in days. Keep in sync with firestore.rules. */
export const HOLD_DAYS = 90;
export const EXTEND_DAYS = 30;
export const MAX_EXTENSIONS = 1;
