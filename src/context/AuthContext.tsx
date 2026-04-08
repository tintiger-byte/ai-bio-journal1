import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

interface UserProfile {
  uid?: string;
  email?: string;
  displayName: string;
  role: 'student' | 'teacher';
  className: string;
  studentNumber?: string;
  badges: string[];
  points: number;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  teacherSignIn: () => Promise<void>;
  studentSignIn: (className: string, number: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check local storage for student session
    const studentSession = localStorage.getItem('student_session');
    if (studentSession) {
      const data = JSON.parse(studentSession);
      setProfile(data);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setProfile(userDoc.data() as UserProfile);
        } else {
          // New teacher
          const newProfile: UserProfile = {
            uid: user.uid,
            email: user.email || '',
            displayName: user.displayName || '',
            role: 'teacher',
            className: '',
            badges: [],
            points: 0
          };
          await setDoc(doc(db, 'users', user.uid), newProfile);
          setProfile(newProfile);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const teacherSignIn = async () => {
    try {
      const provider = new GoogleAuthProvider();
      // Clear student session if exists
      localStorage.removeItem('student_session');
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      console.error('Teacher sign in error:', error);
      throw error;
    }
  };

  const studentSignIn = async (className: string, number: string, name: string) => {
    try {
      const studentProfile: UserProfile = {
        displayName: name,
        role: 'student',
        className,
        studentNumber: number,
        badges: [],
        points: 0
      };
      localStorage.setItem('student_session', JSON.stringify(studentProfile));
      setProfile(studentProfile);
      setUser(null); // Ensure Firebase user is null for student mode
    } catch (error: any) {
      console.error('Student sign in error:', error);
      throw error;
    }
  };

  const logout = async () => {
    localStorage.removeItem('student_session');
    await signOut(auth);
    setProfile(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, teacherSignIn, studentSignIn, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
