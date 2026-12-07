import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';

export interface DbUserProfile {
  id: number;
  uid: string;
  email: string;
  displayName: string | null;
  role: string;
}

interface AuthContextValue {
  firebaseUser: User | null;
  dbUser: DbUserProfile | null;
  loading: boolean;
  authError: string | null;
  getIdToken: () => Promise<string | null>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [dbUser, setDbUser] = useState<DbUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const syncWithBackend = useCallback(async (user: User | null) => {
    if (!user) {
      setDbUser(null);
      return;
    }
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Unable to verify session');
      }
      const data = await res.json();
      setDbUser(data.user ?? null);
      setAuthError(null);
    } catch (err) {
      console.error('Session sync failed:', err);
      setAuthError(err instanceof Error ? err.message : 'Session verification error');
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      await syncWithBackend(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [syncWithBackend]);

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      const credential = await signInWithPopup(auth, googleAuthProvider);
      await syncWithBackend(credential.user);
    } catch (err) {
      console.error('Google sign-in failed:', err);
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed');
    }
  };

  const logout = async () => {
    await signOut(auth);
    setDbUser(null);
  };

  const getIdToken = async () => {
    if (!firebaseUser) return null;
    return firebaseUser.getIdToken();
  };

  const refreshProfile = async () => {
    await syncWithBackend(firebaseUser);
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        dbUser,
        loading,
        authError,
        getIdToken,
        signInWithGoogle,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
