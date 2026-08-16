import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { UserProfile, UserRole, ResidenceSetup } from '../types';

/**
 * Register a new user in Firebase Auth and save user profile + residence to Firestore
 */
export const registerUser = async (
  profileData: Partial<UserProfile> & { password: string },
  residenceData?: ResidenceSetup
): Promise<UserProfile> => {
  const { email, password, name, phone, role, callsign, badgeNumber } = profileData;

  if (!email || !password) {
    throw new Error('Email and password are required for registration.');
  }

  // 1. Create User in Firebase Auth
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const firebaseUser = userCredential.user;

  // 2. Build clean User Profile object without undefined fields for Firestore compatibility
  const userProfile: UserProfile = {
    id: firebaseUser.uid,
    name: name || email.split('@')[0],
    email: firebaseUser.email || email,
    phone: phone || '',
    role: role || 'resident',
    ...(role === 'security' && callsign ? { callsign } : {}),
    ...(role === 'security' && badgeNumber ? { badgeNumber } : {}),
    ...(residenceData ? { residence: residenceData } : {}),
  };

  // 3. Save User Profile document in Firestore under 'users' collection
  await setDoc(doc(db, 'users', firebaseUser.uid), userProfile);

  return userProfile;
};

/**
 * Login user via Firebase Auth and fetch profile from Firestore
 */
export const loginUser = async (email: string, password: string): Promise<UserProfile> => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const uid = userCredential.user.uid;

  const userDocRef = doc(db, 'users', uid);
  const userDocSnap = await getDoc(userDocRef);

  if (userDocSnap.exists()) {
    return userDocSnap.data() as UserProfile;
  } else {
    // Fallback profile if Firestore doc does not exist yet
    const fallbackProfile: UserProfile = {
      id: uid,
      name: email.split('@')[0],
      email: email,
      phone: '',
      role: 'resident',
    };
    await setDoc(userDocRef, fallbackProfile);
    return fallbackProfile;
  }
};

/**
 * Logout current user
 */
export const logoutUser = async (): Promise<void> => {
  await firebaseSignOut(auth);
};

/**
 * Update user residence setup in Firestore
 */
export const updateUserResidenceInFirestore = async (
  userId: string,
  residenceData: ResidenceSetup
): Promise<void> => {
  const cleanResidence: Record<string, any> = {};
  Object.entries(residenceData).forEach(([key, val]) => {
    if (val !== undefined && val !== null) {
      cleanResidence[key] = val;
    }
  });

  const userDocRef = doc(db, 'users', userId);
  await updateDoc(userDocRef, {
    residence: cleanResidence,
  });
};

/**
 * Fetch current user profile from Firestore by UID
 */
export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  const userDocRef = doc(db, 'users', userId);
  const userDocSnap = await getDoc(userDocRef);
  if (userDocSnap.exists()) {
    return userDocSnap.data() as UserProfile;
  }
  return null;
};
