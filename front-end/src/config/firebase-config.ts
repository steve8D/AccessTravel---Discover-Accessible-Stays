import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBoCCJgQgacQ0mSLGK1GsLlnrKYCwL-ok8",
  authDomain: "accesstravel-website.firebaseapp.com",
  projectId: "accesstravel-website",
  storageBucket: "accesstravel-website.firebasestorage.app",
  messagingSenderId: "406904769677",
  appId: "1:406904769677:web:6fd0fbeedaebee9baea6c4",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export { app, auth };
