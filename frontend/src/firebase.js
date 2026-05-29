import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCaH0mUjWYGrhWp_3WhYGMRutbVgtzNOOY",
  authDomain: "instagram-clone-f046d.firebaseapp.com",
  projectId: "instagram-clone-f046d",
  storageBucket: "instagram-clone-f046d.firebasestorage.app",
  messagingSenderId: "643507056190",
  appId: "1:643507056190:web:d747862e5a89a9c0176b6f",
  measurementId: "G-F7GESZKD9B"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);