import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDmT7I5G9ypI_QTHVUI8vWgmooYeCwjix4",
  authDomain: "starmarket-uz.firebaseapp.com",
  projectId: "starmarket-uz",
  storageBucket: "starmarket-uz.firebasestorage.app",
  messagingSenderId: "656275772379",
  appId: "1:656275772379:web:71033982fe3527f711cdfe"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);