
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";

import {
  getAuth
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

import {
  getFirestore
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

// =====================================
// FIREBASE CONFIGURATION
// =====================================

const firebaseConfig = {
  apiKey: "AIzaSyCAbbePOum-F_JTR9EOcOmxKnwzLpv-FI4",
  authDomain: "campus-connect-smart-locker.firebaseapp.com",
  projectId: "campus-connect-smart-locker",
  storageBucket: "campus-connect-smart-locker.firebasestorage.app",
  messagingSenderId: "175258884926",
  appId: "1:175258884926:web:3bbb741097d2ff0a046a6f"
};

// =====================================
// INITIALIZE FIREBASE
// =====================================

const app = initializeApp(firebaseConfig);

// Firebase Authentication
const auth = getAuth(app);

// Cloud Firestore Database
const db = getFirestore(app);

// =====================================
// MAKE FIREBASE AVAILABLE GLOBALLY
// =====================================

window.firebaseServices = {
  app,
  auth,
  db
};

console.log("Firebase initialized successfully!");

// =====================================
// EXPORT FIREBASE SERVICES
// =====================================

export {
  app,
  auth,
  db
};
