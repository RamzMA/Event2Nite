import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";



const firebaseConfig = {
  apiKey: "AIzaSyA1Lt8HMSLJ8_TB_A8zUvWKWF07yUOiOK4",
  authDomain: "event2nite-acbbd.firebaseapp.com",
  projectId: "event2nite-acbbd",
  storageBucket: "event2nite-acbbd.firebasestorage.app",
  messagingSenderId: "330920390661",
  appId: "1:330920390661:web:85a912b07c9d3b211a6c6c",
  measurementId: "G-V4YGW2Q5BL"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export { app, analytics };