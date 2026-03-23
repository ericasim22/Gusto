// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDdZFl4cf2vuyzutI1WkzifoQSPDgxT91Q",
  authDomain: "gusto-89650.firebaseapp.com",
  projectId: "gusto-89650",
  storageBucket: "gusto-89650.firebasestorage.app",
  messagingSenderId: "185558419394",
  appId: "1:185558419394:web:d580f027bb57cf9b8bf85b",
  measurementId: "G-RY0F4MFM91"
};

// Initialize Firebase
const firebaseApp = initializeApp(firebaseConfig);

export const db = getFirestore(firebaseApp);
export default firebaseApp;