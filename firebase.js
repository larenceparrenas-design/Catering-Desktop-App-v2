// src/firebase.js
import { initializeApp } from "firebase/app";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  clearIndexedDbPersistence,
} from "firebase/firestore";
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
} from "firebase/auth";
import { getStorage } from "firebase/storage";

// 🔹 Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAQENgLHcMUkY1NDG6qQjU0iqm2s7e7XiM",
  authDomain: "e-cater-24bfb.firebaseapp.com",
  projectId: "e-cater-24bfb",
  storageBucket: "e-cater-24bfb.appspot.com",
  messagingSenderId: "456019997965",
  appId: "1:456019997965:web:a6449328753478a53cac44",
};

// 🔹 Initialize Firebase
const app = initializeApp(firebaseConfig);

// 🔹 Initialize Firestore with persistent cache (fixes BloomFilterError)
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager(),
  }),
});

// 🧹 Optional: clear persistence manually only if corruption happens
// (uncomment if you still get BloomFilterError once, then comment again)
// clearIndexedDbPersistence(db).catch(() => {});

// 🔹 Auth setup
export const auth = getAuth(app);
setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.error("Auth persistence setup error:", err);
});

// 🔹 Storage setup
export const storage = getStorage(app);

export default app;
