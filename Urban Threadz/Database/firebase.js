import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCXa-mh5z8D19PYVfEhn4Kg94hbAR9uSDA",
  authDomain: "urban-threadz.firebaseapp.com",
  projectId: "urban-threadz",
  storageBucket: "urban-threadz.firebasestorage.app",
  messagingSenderId: "453644442093",
  appId: "1:453644442093:web:dbb514c826ad1f2e7fefe4",
  measurementId: "G-W8T6HX9DZ2"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);