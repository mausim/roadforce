 
// ========================================
// ROADFORCE - FIREBASE CONFIGURATION
// ========================================

// Firebase SDK imports (CDN method)
import { initializeApp } from
  "https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js";

import { getAuth } from
  "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

import { getFirestore } from
  "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

import { getStorage } from
  "https://www.gstatic.com/firebasejs/13.3.0/firebase-storage.js";

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC7u3p4YVBZj903Ioy9CsJuWtc1KmekvY4",
  authDomain: "roadforce-79b1a.firebaseapp.com",
  projectId: "roadforce-79b1a",
  storageBucket: "roadforce-79b1a.firebasestorage.app",
  messagingSenderId: "902793534464",
  appId: "1:902793534464:web:bc570d489b542cb0fa4ce5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

console.log("RoadForce Firebase connected successfully!");
