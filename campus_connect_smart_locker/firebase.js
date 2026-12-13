
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCAbbePOum-F_JTR9EOcOmxKnwzLpv-FI4",
  authDomain: "campus-connect-smart-locker.firebaseapp.com",
  projectId: "campus-connect-smart-locker",
  storageBucket: "campus-connect-smart-locker.firebasestorage.app",
  messagingSenderId: "175258884926",
  appId: "1:175258884926:web:3bbb741097d2ff0a046a6f"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);

// Make Firebase services available to the existing app.
window.firebaseServices = { app, auth, db };

console.log("Firebase initialized successfully!");

export { auth, db };