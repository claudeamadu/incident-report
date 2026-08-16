import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/config/firebase';
import { registerUser, loginUser, logoutUser, updateUserResidenceInFirestore, getUserProfile } from '@/services/authService';
import { UserProfile, UserRole, ResidenceSetup } from '@/types';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (profileData: Partial<UserProfile> & { password: string }, residenceData?: ResidenceSetup) => Promise<void>;
  updateResidence: (residenceData: ResidenceSetup) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const profile = await getUserProfile(firebaseUser.uid);
          setUser(profile || {
            id: firebaseUser.uid,
            name: firebaseUser.email?.split('@')[0] || 'User',
            email: firebaseUser.email || '',
            phone: '',
            role: 'resident',
          });
        } catch (err) {
          console.warn('Error fetching Firestore profile:', err);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const userProfile = await loginUser(email, password);
      setUser(userProfile);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
  };

  const register = async (profileData: Partial<UserProfile> & { password: string }, residenceData?: ResidenceSetup) => {
    setLoading(true);
    try {
      const newUser = await registerUser(profileData, residenceData);
      setUser(newUser);
    } finally {
      setLoading(false);
    }
  };

  const updateResidence = async (residenceData: ResidenceSetup) => {
    if (user) {
      await updateUserResidenceInFirestore(user.id, residenceData);
      setUser({
        ...user,
        residence: residenceData,
      });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        logout,
        register,
        updateResidence,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
