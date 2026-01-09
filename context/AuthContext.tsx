import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { 
  onAuthChange, 
  loginWithEmail, 
  logoutUser, 
  resetPassword, 
  changePassword,
  getUserProfile,
  saveUserProfile
} from '../config/firebase';
import { User, Role } from '../types';

// ============================================================================
// AUTH CONTEXT TYPES
// ============================================================================

interface AuthState {
  firebaseUser: FirebaseUser | null;
  userProfile: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>;
  updatePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  updateProfile: (updates: Partial<User>) => Promise<{ success: boolean; error?: string }>;
  clearError: () => void;
}

// ============================================================================
// DEV MODE CONFIGURATION
// ============================================================================

// Set to true to bypass Firebase auth and use mock data during development
const DEV_MODE = import.meta.env.VITE_DEV_MODE === 'true' || 
  import.meta.env.VITE_FIREBASE_API_KEY === undefined ||
  import.meta.env.VITE_FIREBASE_API_KEY === 'YOUR_API_KEY';

// ============================================================================
// AUTH CONTEXT
// ============================================================================

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    firebaseUser: null,
    userProfile: null,
    isLoading: true,
    isAuthenticated: false,
    error: null
  });

  // Handle Firebase auth state changes
  useEffect(() => {
    // In dev mode, skip Firebase auth listener
    if (DEV_MODE) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        isAuthenticated: false
      }));
      return;
    }

    const unsubscribe = onAuthChange(async (firebaseUser) => {
      if (firebaseUser) {
        // User is signed in - fetch their profile
        const profileResult = await getUserProfile(firebaseUser.uid);
        
        if (profileResult.success && profileResult.data) {
          setState({
            firebaseUser,
            userProfile: profileResult.data as User,
            isLoading: false,
            isAuthenticated: true,
            error: null
          });
        } else {
          // User authenticated but no profile - create basic profile
          const basicProfile: User = {
            id: firebaseUser.uid,
            name: firebaseUser.displayName || 'User',
            email: firebaseUser.email || '',
            phone: '',
            roles: [Role.CLEANER], // Default role
            timezone: 'America/Phoenix'
          };
          
          await saveUserProfile(firebaseUser.uid, basicProfile);
          
          setState({
            firebaseUser,
            userProfile: basicProfile,
            isLoading: false,
            isAuthenticated: true,
            error: null
          });
        }
      } else {
        // User is signed out
        setState({
          firebaseUser: null,
          userProfile: null,
          isLoading: false,
          isAuthenticated: false,
          error: null
        });
      }
    });

    return () => unsubscribe();
  }, []);

  // Login function
  const login = useCallback(async (email: string, password: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    // In dev mode, use mock authentication
    if (DEV_MODE) {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock users for dev mode
      const mockCredentials: Record<string, { password: string; profile: User }> = {
        'alice@sarvam.ops': {
          password: 'admin123',
          profile: {
            id: 'u1',
            name: 'Alice Admin',
            email: 'alice@sarvam.ops',
            phone: '555-1000',
            roles: [Role.ADMIN],
            timezone: 'America/Phoenix'
          }
        },
        'charlie@sarvam.ops': {
          password: 'cleaner123',
          profile: {
            id: 'u2',
            name: 'Charlie Cleaner',
            email: 'charlie@sarvam.ops',
            phone: '555-1001',
            roles: [Role.CLEANER],
            timezone: 'America/Phoenix'
          }
        },
        'ian@sarvam.ops': {
          password: 'inspector123',
          profile: {
            id: 'u3',
            name: 'Ian Inspector',
            email: 'ian@sarvam.ops',
            phone: '555-1002',
            roles: [Role.INSPECTOR, Role.CLEANER],
            timezone: 'America/Phoenix'
          }
        },
        'sam@example.com': {
          password: 'client123',
          profile: {
            id: 'u4',
            name: 'Sam Client',
            email: 'sam@example.com',
            phone: '555-0101',
            roles: [Role.CLIENT],
            timezone: 'America/Phoenix'
          }
        }
      };

      const user = mockCredentials[email.toLowerCase()];
      
      if (!user) {
        setState(prev => ({ 
          ...prev, 
          isLoading: false, 
          error: 'No account found with this email address.' 
        }));
        return { success: false, error: 'No account found with this email address.' };
      }

      if (user.password !== password) {
        setState(prev => ({ 
          ...prev, 
          isLoading: false, 
          error: 'Incorrect password. Please try again.' 
        }));
        return { success: false, error: 'Incorrect password. Please try again.' };
      }

      setState({
        firebaseUser: null,
        userProfile: user.profile,
        isLoading: false,
        isAuthenticated: true,
        error: null
      });

      return { success: true };
    }

    // Production Firebase authentication
    const result = await loginWithEmail(email, password);

    if (!result.success) {
      setState(prev => ({ ...prev, isLoading: false, error: result.error }));
      return { success: false, error: result.error };
    }

    return { success: true };
  }, []);

  // Logout function
  const logout = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true }));

    if (DEV_MODE) {
      await new Promise(resolve => setTimeout(resolve, 300));
      setState({
        firebaseUser: null,
        userProfile: null,
        isLoading: false,
        isAuthenticated: false,
        error: null
      });
      return;
    }

    await logoutUser();
  }, []);

  // Send password reset email
  const sendPasswordReset = useCallback(async (email: string) => {
    if (DEV_MODE) {
      await new Promise(resolve => setTimeout(resolve, 500));
      return { success: true };
    }

    return await resetPassword(email);
  }, []);

  // Update password
  const updatePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    if (DEV_MODE) {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Validate password strength
      if (newPassword.length < 6) {
        return { success: false, error: 'Password should be at least 6 characters.' };
      }
      
      return { success: true };
    }

    return await changePassword(currentPassword, newPassword);
  }, []);

  // Update user profile
  const updateProfile = useCallback(async (updates: Partial<User>) => {
    if (!state.userProfile) {
      return { success: false, error: 'No user logged in' };
    }

    if (DEV_MODE) {
      await new Promise(resolve => setTimeout(resolve, 300));
      setState(prev => ({
        ...prev,
        userProfile: prev.userProfile ? { ...prev.userProfile, ...updates } : null
      }));
      return { success: true };
    }

    const result = await saveUserProfile(state.userProfile.id, updates);
    
    if (result.success) {
      setState(prev => ({
        ...prev,
        userProfile: prev.userProfile ? { ...prev.userProfile, ...updates } : null
      }));
    }

    return result;
  }, [state.userProfile]);

  // Clear error
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  const value: AuthContextType = {
    ...state,
    login,
    logout,
    sendPasswordReset,
    updatePassword,
    updateProfile,
    clearError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;

