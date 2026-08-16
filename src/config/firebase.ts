import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { initializeAuth, getReactNativePersistence, getAuth, Auth } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: "AIzaSyDHjqySNPa8DuN2PTJse0sP5hivrBkXdVg",
  authDomain: "studio-2795277953-5413f.firebaseapp.com",
  projectId: "studio-2795277953-5413f",
  storageBucket: "studio-2795277953-5413f.firebasestorage.app",
  messagingSenderId: "333265949296",
  appId: "1:333265949296:web:a5c73b7204377836869ab5"
};

// Initialize Firebase App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Auth with AsyncStorage persistence
let auth: Auth;
if (Platform.OS === 'web') {
  auth = getAuth(app);
} else {
  try {
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    auth = getAuth(app);
  }
}

export { auth };

// Initialize Cloud Firestore and Storage
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;


