import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

function getEnv(key: string): string {
  try {
    const metaEnv = (import.meta as any)?.env;
    if (metaEnv) {
      const v = metaEnv[`VITE_${key}`] || metaEnv[`NEXT_PUBLIC_${key}`];
      if (v) return v;
    }
  } catch {}
  try {
    const g = typeof globalThis !== 'undefined' ? (globalThis as any) : {};
    if (g.process && g.process.env) {
      const v = g.process.env[`VITE_${key}`] || g.process.env[`NEXT_PUBLIC_${key}`];
      if (v) return v;
    }
  } catch {}
  return "";
}

const firebaseConfig = {
  apiKey: getEnv("FIREBASE_API_KEY"),
  authDomain: getEnv("FIREBASE_AUTH_DOMAIN"),
  projectId: getEnv("FIREBASE_PROJECT_ID"),
  storageBucket: getEnv("FIREBASE_STORAGE_BUCKET"),
  messagingSenderId: getEnv("FIREBASE_MESSAGING_SENDER_ID"),
  appId: getEnv("FIREBASE_APP_ID"),
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  firebaseConfig.authDomain
);

// Initialize Firebase safely
export const app = isFirebaseConfigured
  ? (getApps().length ? getApp() : initializeApp(firebaseConfig))
  : null;

export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
