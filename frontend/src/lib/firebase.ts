// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBvl8pybKTLiSHSJjQMaJ_RpFuRbprB_2Y",
  authDomain: "e-com-auth-eed91.firebaseapp.com",
  projectId: "e-com-auth-eed91",
  storageBucket: "e-com-auth-eed91.firebasestorage.app",
  messagingSenderId: "311692244867",
  appId: "1:311692244867:web:0236b83ff26d2a8f2da8b6",
  measurementId: "G-KJ234N777G"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
