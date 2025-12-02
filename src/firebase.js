import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, setPersistence, browserLocalPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";

// --- Firebase Configuration ---
const firebaseConfig = {
  apiKey: "AIzaSyA1Lt8HMSLJ8_TB_A8zUvWKWF07yUOiOK4",
  authDomain: "event2nite-acbbd.firebaseapp.com",
  projectId: "event2nite-acbbd",
  storageBucket: "event2nite-acbbd.firebasestorage.app",
  messagingSenderId: "330920390661",
  appId: "1:330920390661:web:85a912b07c9d3b211a6c6c",
  measurementId: "G-V4YGW2Q5BL"
};

// --- Initialize Firebase ---
const app = initializeApp(firebaseConfig);

// --- Initialize Analytics ---
let analytics;
let appCheck;
if (typeof window !== "undefined") {
  analytics = getAnalytics(app);


  if (import.meta.env.DEV && import.meta.env.VITE_APPCHECK_DEBUG_TOKEN) {
    self.FIREBASE_APPCHECK_DEBUG_TOKEN = import.meta.env.VITE_APPCHECK_DEBUG_TOKEN;
  }

  // Initialize App Check with reCAPTCHA v3 provider
  try {
    const siteKey = import.meta.env.VITE_RECAPTCHA_V3_SITE_KEY;
    if (!siteKey) {
      console.warn("Missing reCAPTCHA v3 site key (VITE_RECAPTCHA_V3_SITE_KEY)");
    } else {
      appCheck = initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(siteKey),
        isTokenAutoRefreshEnabled: true
      });
    }
  } catch (e) {
    console.error("Failed to initialize App Check", e);
  }
}

// --- Initialize Firestore, Auth, and Storage ---
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);


setPersistence(auth, browserLocalPersistence).catch(() => {
  console.error("Failed to set auth persistence");
});

// --- Export everything cleanly ---
export { app, db, auth, storage, analytics, appCheck };
