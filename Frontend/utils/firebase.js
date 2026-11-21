// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "cortex-ai-d8414.firebaseapp.com",
  projectId: "cortex-ai-d8414",
  storageBucket: "cortex-ai-d8414.firebasestorage.app",
  messagingSenderId: "1011060618374",
  appId: "1:1011060618374:web:70b81b9a0d3d32d799cd07"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app)
export const googleProvider=new GoogleAuthProvider()
