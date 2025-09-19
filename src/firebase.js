// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyBgZ1-ETuC3Pn-YHDKPbxqNg9zyQu0I2UM",
    authDomain: "find-question-d2137.firebaseapp.com",
    projectId: "find-question-d2137",
    storageBucket: "find-question-d2137.firebasestorage.app",
    messagingSenderId: "253482275953",
    appId: "1:253482275953:web:9490939301f23fd60cb7d0",
    measurementId: "G-ELYEEVJ8S2",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
