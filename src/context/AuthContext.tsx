import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../services/api';
import { syncUserToFirestore } from '../services/firestoreSync';
import { syncHospitalIdentityFields } from '../utils/userProfileSync';
import { broadcastEcosystemChange } from '../services/realtimeSync';
import {
  signInWithGooglePopup,
  isCurrentDomainAuthorized,
  AUTHORIZED_PRODUCTION_DOMAINS,
} from '../services/firebaseAuth';

export const AUTHORIZED_ADMIN_EMAILS = ['aivirtualcare@gmail.com'];

export function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return AUTHORIZED_ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

function sanitizeUserRole(u: User | null): User | null {
  if (!u) return null;
  if (u.role === 'admin' && !isAuthorizedAdminEmail(u.email)) {
    return { ...u, role: 'patient' };
  }
  return u;
}

/**
 * Checks whether the current session is running inside the AI Studio App / Dev / Preview
 * environment rather than the standalone public published domain (`shm-systems.ai.studio`).
 */
export function isAppOnlyEnvironment(): boolean {
  if (typeof window === 'undefined') return true;
  const host = (window.location.hostname || '').toLowerCase();
  // Explicitly skip on the public published domain `shm-systems.ai.studio`
  if (host === 'shm-systems.ai.studio' || host.endsWith('.ai.studio')) {
    return false;
  }
  return true;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authorizedDomains: string[];
  signInAnimationUser: User | null;
  dismissSignInAnimation: () => void;
  triggerSignInAnimation: () => void;
  isAppEnvironment: boolean;
  sendOtp: (email: string) => Promise<{ success: boolean; message: string }>;
  verifyOtp: (email: string, otp: string) => Promise<boolean>;
  login: (email: string) => Promise<void>;
  loginWithGoogle: (customEmail?: string, customName?: string, avatarUrl?: string) => Promise<void>;
  register: (payload: any) => Promise<any>;
  updateProfile: (payload: any) => Promise<void>;
  deleteAccount: () => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [signInAnimationUser, setSignInAnimationUser] = useState<User | null>(null);
  const isAppEnvironment = isAppOnlyEnvironment();

  const launchWelcomeAnimationIfApp = (signedInUser: User) => {
    // User requirement: remove entry animations for patients when they sign into the portal
    if (signedInUser?.role === 'patient') {
      setSignInAnimationUser(null);
      return;
    }
    if (isAppOnlyEnvironment()) {
      setSignInAnimationUser(signedInUser);
    }
  };

  useEffect(() => {
    const domainCheck = isCurrentDomainAuthorized();
    if (!domainCheck.isAuthorized) {
      console.warn(
        `[Firebase Auth] Hostname "${domainCheck.hostname}" (${domainCheck.origin}) is not in the expected Authorized Domains list for project "${domainCheck.projectId}".`
      );
    }

    // Check if user session stored in localStorage
    const savedUserId = localStorage.getItem('smarthealth_user_id');
    const cachedUserStr = localStorage.getItem('smarthealth_user_data');
    if (cachedUserStr) {
      try {
        const cached = sanitizeUserRole(JSON.parse(cachedUserStr));
        if (cached && cached.id) {
          setUser(cached);
          localStorage.setItem('smarthealth_user_data', JSON.stringify(cached));
        }
      } catch {}
    }

    if (savedUserId || cachedUserStr) {
      api.getAllUsers().then((users) => {
        if (Array.isArray(users)) {
          let cached: any = null;
          try { cached = cachedUserStr ? JSON.parse(cachedUserStr) : null; } catch {}
          const found = users.find((u) => (savedUserId && u.id === savedUserId) || (cached?.email && u.email?.toLowerCase() === cached.email.toLowerCase()));
          if (found) {
            const safeFound = sanitizeUserRole(found)!;
            setUser(safeFound);
            localStorage.setItem('smarthealth_user_id', safeFound.id);
            localStorage.setItem('smarthealth_user_data', JSON.stringify(safeFound));
          } else if (cached && cached.id) {
            const safeCached = sanitizeUserRole(cached);
            setUser(safeCached);
          }
        }
        setIsLoading(false);
      }).catch(() => {
        setIsLoading(false);
      });
    } else {
      setIsLoading(false);
    }
  }, []);

  const sendOtp = async (email: string) => {
    const res = await api.sendOtp(email);
    return res;
  };

  const verifyOtp = async (email: string, otp: string) => {
    const res = await api.verifyOtp(email, otp);
    return res.verified;
  };

  const login = async (email: string) => {
    setIsLoading(true);
    try {
      const res = await api.login(email);
      setUser(res.user);
      localStorage.setItem('smarthealth_user_id', res.user.id);
      localStorage.setItem('smarthealth_user_data', JSON.stringify(res.user));
      launchWelcomeAnimationIfApp(res.user);
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async (customEmail?: string, customName?: string, customAvatarUrl?: string) => {
    setIsLoading(true);
    try {
      let resolvedEmail = customEmail?.trim().toLowerCase() || '';
      let resolvedName = customName?.trim() || '';
      let resolvedAvatar = customAvatarUrl || '';

      if (!resolvedEmail) {
        const cred = await signInWithGooglePopup();
        resolvedEmail = (cred.user.email || '').trim().toLowerCase();
        resolvedName = cred.user.displayName || resolvedEmail.split('@')[0] || 'Google User';
        resolvedAvatar = cred.user.photoURL || '';
      }

      if (!resolvedEmail || !resolvedEmail.includes('@')) {
        throw new Error('Please select a valid Google account.');
      }

      const name = resolvedName || resolvedEmail.split('@')[0];
      const avatarUrl = resolvedAvatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`;

      const res = await api.googleLogin({ email: resolvedEmail, name, avatarUrl, autoCreateIfNotFound: true });
      setUser(res.user);
      localStorage.setItem('smarthealth_user_id', res.user.id);
      localStorage.setItem('smarthealth_user_data', JSON.stringify(res.user));
      launchWelcomeAnimationIfApp(res.user);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (payload: any) => {
    setIsLoading(true);
    try {
      const res = await api.register(payload);
      if (res.user.role === 'patient' && res.user.status === 'active') {
        setUser(res.user);
        localStorage.setItem('smarthealth_user_id', res.user.id);
        localStorage.setItem('smarthealth_user_data', JSON.stringify(res.user));
        launchWelcomeAnimationIfApp(res.user);
      }
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (payload: any) => {
    if (!user) return;
    setIsLoading(true);
    try {
      const normalizedPayload = syncHospitalIdentityFields(user, payload);
      const res = await api.updateUser(user.id, {
        ...payload,
        name: normalizedPayload.name,
        avatarUrl: normalizedPayload.avatarUrl,
        ...(normalizedPayload.role === 'hospital' && normalizedPayload.hospitalProfile
          ? { hospitalProfile: normalizedPayload.hospitalProfile }
          : {}),
      });
      const finalUser = syncHospitalIdentityFields(user, res.user || normalizedPayload);
      setUser(finalUser);
      localStorage.setItem('smarthealth_user_data', JSON.stringify(finalUser));
      void syncUserToFirestore(finalUser);
      broadcastEcosystemChange('profile', { userId: finalUser.id, user: finalUser });
      api.recordActivityLog({
        userEmail: finalUser.email,
        userName: finalUser.name,
        userRole: finalUser.role,
        action: 'PROFILE_UPDATED',
        details: `${finalUser.name} (${finalUser.role}) updated their account profile / photo`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const deleteAccount = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      api.recordActivityLog({
        userEmail: user.email,
        userName: user.name,
        userRole: user.role,
        action: 'ACCOUNT_DELETED',
        details: `${user.name} (${user.email}) deleted their account`,
      });
      await api.deleteUser(user.id);
      setUser(null);
      setSignInAnimationUser(null);
      localStorage.removeItem('smarthealth_user_id');
      localStorage.removeItem('smarthealth_user_data');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    if (user) {
      api.recordActivityLog({
        userEmail: user.email,
        userName: user.name,
        userRole: user.role,
        action: 'SIGN_OUT',
        details: `${user.name} (${user.role.toUpperCase()}) signed out of the portal`,
      });
    }
    setUser(null);
    setSignInAnimationUser(null);
    localStorage.removeItem('smarthealth_user_id');
    localStorage.removeItem('smarthealth_user_data');
  };

  const refreshUser = async () => {
    if (!user) return;
    try {
      const updated = await api.getUserById(user.id);
      if (updated) {
        const synced = syncHospitalIdentityFields(user, updated);
        setUser(synced);
        localStorage.setItem('smarthealth_user_data', JSON.stringify(synced));
      }
    } catch (err) {
      try {
        const allUsers = await api.getAllUsers();
        const updated = allUsers.find((u) => u.id === user.id);
        if (updated) {
          const synced = syncHospitalIdentityFields(user, updated);
          setUser(synced);
          localStorage.setItem('smarthealth_user_data', JSON.stringify(synced));
        }
      } catch (e) {
        console.error('Failed to refresh user', e);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        authorizedDomains: AUTHORIZED_PRODUCTION_DOMAINS,
        signInAnimationUser,
        dismissSignInAnimation: () => setSignInAnimationUser(null),
        triggerSignInAnimation: () => {
          if (user && user.role !== 'patient' && isAppOnlyEnvironment()) {
            setSignInAnimationUser(user);
          }
        },
        isAppEnvironment,
        sendOtp,
        verifyOtp,
        login,
        loginWithGoogle,
        register,
        updateProfile,
        deleteAccount,
        logout,
        refreshUser,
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

