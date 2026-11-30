import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyBrRa5yuDUkTr2yo4ZYqy5RNe6FZwhphbc",
  authDomain: "archive-of-rain.firebaseapp.com",
  databaseURL: "https://archive-of-rain-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "archive-of-rain",
  storageBucket: "archive-of-rain.firebasestorage.app",
  messagingSenderId: "685280901631",
  appId: "1:685280901631:web:a9e37f5a4439bd57144fca",
  measurementId: "G-H3S8WWZCSK"
};
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
