// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAQImAn_v78vPw6EAqk-biC6d2nm8eK4YA",
  authDomain: "sebastian-eba7a.web.app",
  projectId: "sebastian-eba7a",
  storageBucket: "sebastian-eba7a.firebasestorage.app",
  messagingSenderId: "159946785389",
  appId: "1:159946785389:web:50cbda79df19ab77117564",
  measurementId: "G-C55CSG8MS3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export { app, analytics };