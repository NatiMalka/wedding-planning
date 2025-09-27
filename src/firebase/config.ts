import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA3mkI5kfUpnylEeUmMWqcVq1t_YDWEhX0",
  authDomain: "wedding-planning-335c6.firebaseapp.com",
  projectId: "wedding-planning-335c6",
  storageBucket: "wedding-planning-335c6.firebasestorage.app",
  messagingSenderId: "477716713653",
  appId: "1:477716713653:web:01883337d42931e7baaefc",
  measurementId: "G-9TGTMFN9J3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

// Initialize Cloud Storage and get a reference to the service
export const storage = getStorage(app);

export default app;
