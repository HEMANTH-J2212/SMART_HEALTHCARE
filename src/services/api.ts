import {
  User,
  IoTReading,
  HealthcareItem,
  Appointment,
  Prescription,
  EmergencyAlert,
  DriverSafetyReading,
  DoctorTransferRequest,
  DoctorLeaveRequest,
  KitPaymentOrder,
  PatientDoctorRequest,
  LabTestOrder
} from '../types';
import {
  fetchUsersFromFirestore,
  indexUsersForFirestoreSync,
  syncUserToFirestore,
  syncAppointmentToFirestore,
  syncEmergencyToFirestore,
  syncPrescriptionToFirestore,
  syncPatientRequestToFirestore,
  syncDoctorLeaveToFirestore,
  syncIoTReadingToFirestore,
  syncDriverReadingToFirestore,
  syncHealthcareItemToFirestore,
} from './firestoreSync';
import { broadcastEcosystemChange } from './realtimeSync';

const MASTER_ADMIN_FALLBACK_USER: User = {
  id: 'user-admin-main',
  name: 'Master Admin HEMANTH',
  email: 'aivirtualcare@gmail.com',
  phone: '+1 (555) 019-2834',
  role: 'admin',
  status: 'active',
  avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=HEMANTH',
  createdAt: '2026-01-01T00:00:00.000Z',
};

const KNOWN_SEEDED_USERS: Record<string, User> = {
  'aivirtualcare@gmail.com': MASTER_ADMIN_FALLBACK_USER,
};

function getStoredUserHeaders(): Record<string, string> {
  try {
    const raw = typeof window !== 'undefined' ? localStorage.getItem('smarthealth_user_data') : null;
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.email) return {};
    return {
      'X-User-Id': String(parsed.id || ''),
      'X-User-Email': String(parsed.email || ''),
      'X-User-Name': String(parsed.name || ''),
      'X-User-Role': String(parsed.role || ''),
    };
  } catch {
    return {};
  }
}

async function fetchWithRetry(
  url: string,
  options: RequestInit = {},
  retries: number = 2
): Promise<Response> {
  const userHeaders = getStoredUserHeaders();
  const mergedOptions: RequestInit = {
    credentials: 'include',
    cache: 'no-store',
    ...options,
    headers: {
      'Cache-Control': 'no-cache',
      ...userHeaders,
      ...(options.headers || {}),
    },
  };

  let lastErr: any = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, mergedOptions);
      return res;
    } catch (err: any) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 350 * (attempt + 1)));
      }
    }
  }
  throw lastErr || new Error('Network connection error');
}

async function findUserInFirestoreOrLocal(email: string): Promise<User | null> {
  const normalized = (email || '').trim().toLowerCase();
  if (!normalized) return null;
  if (normalized === 'aivirtualcare@gmail.com') {
    return { ...MASTER_ADMIN_FALLBACK_USER };
  }
  try {
    const cachedRaw = typeof window !== 'undefined' ? localStorage.getItem('smarthealth_user_data') : null;
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw);
      if (cached && cached.email && String(cached.email).trim().toLowerCase() === normalized) {
        return cached as User;
      }
    }
  } catch {
    // ignore
  }
  try {
    const fsUsers = await fetchUsersFromFirestore();
    const found = (fsUsers || []).find(
      (u: any) => u && u.email && String(u.email).trim().toLowerCase() === normalized
    );
    if (found) return found as User;
  } catch {
    // ignore Firestore read error
  }
  if (KNOWN_SEEDED_USERS[normalized]) {
    return { ...KNOWN_SEEDED_USERS[normalized] };
  }
  return null;
}

export const api = {
  // Laptop Local Web Server & Real-Time Activity Logs
  async getServerNetworkInfo(): Promise<any> {
    try {
      const res = await fetchWithRetry('/api/server/network-info', {}, 1);
      if (res.ok) return await res.json();
    } catch {
      // Fallback if static
    }
    const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
    return {
      status: 'running',
      hostname: typeof window !== 'undefined' ? window.location.hostname : 'localhost',
      port: 3000,
      primaryLanUrl: origin,
      lanUrls: [origin],
      connectedDevices: [],
      totalActivityLogs: 0,
    };
  },

  async getActivityLogs(params?: { limit?: number; role?: string; search?: string }): Promise<{
    logs: any[];
    total: number;
    connectedDevices: any[];
    network?: any;
  }> {
    try {
      const q = new URLSearchParams();
      if (params?.limit) q.set('limit', String(params.limit));
      if (params?.role) q.set('role', params.role);
      if (params?.search) q.set('search', params.search);
      const res = await fetchWithRetry(`/api/activity-logs?${q.toString()}`, {}, 1);
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    return { logs: [], total: 0, connectedDevices: [] };
  },

  async recordActivityLog(payload: {
    userEmail?: string;
    userName?: string;
    userRole?: string;
    action: string;
    details: string;
    path?: string;
  }): Promise<void> {
    try {
      await fetch('/api/activity-logs', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...getStoredUserHeaders(),
        },
        body: JSON.stringify({
          ...payload,
          path: payload.path || (typeof window !== 'undefined' ? window.location.pathname : '/'),
        }),
      });
    } catch {
      // Never block UI if activity log call fails
    }
  },

  async clearActivityLogs(): Promise<void> {
    try {
      await fetchWithRetry('/api/activity-logs', { method: 'DELETE' }, 1);
    } catch {}
  },

  // Auth
  async sendOtp(
    email: string,
    options?: { isResend?: boolean }
  ): Promise<{
    success: boolean;
    delivered?: boolean;
    resent?: boolean;
    cooldownSeconds?: number;
    message: string;
  }> {
    const normalizedEmail = (email || '').trim().toLowerCase();
    const res = await fetchWithRetry(
      '/api/auth/send-otp',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: normalizedEmail,
          isResend: Boolean(options?.isResend),
        }),
      },
      1
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const error = new Error(data.error || 'Failed to send verification code to your email.');
      if (typeof data.retryAfterSeconds === 'number') {
        (error as any).retryAfterSeconds = data.retryAfterSeconds;
      }
      throw error;
    }
    return data;
  },

  async verifyOtp(email: string, otp: string): Promise<{ verified: boolean; message?: string }> {
    const normalizedEmail = (email || '').trim().toLowerCase();
    const res = await fetchWithRetry(
      '/api/auth/verify-otp',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, otp: otp.trim() }),
      },
      1
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Invalid or expired verification code.');
    }
    return data;
  },

  async sendPassword(email: string): Promise<{ success: boolean; message: string; password?: string }> {
    const res = await fetchWithRetry('/api/auth/send-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to dispatch password');
    }
    return res.json();
  },

  async googleLogin(payload: { email: string; name: string; avatarUrl?: string; autoCreateIfNotFound?: boolean }): Promise<{ success: boolean; user: User }> {
    const normalizedEmail = (payload.email || '').trim().toLowerCase();
    try {
      const res = await fetchWithRetry('/api/auth/google-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }, 1);
      const isJson = (res.headers.get('content-type') || '').includes('application/json');
      if (res.ok && isJson) {
        const data = await res.json();
        if (data?.user) {
          syncUserToFirestore(data.user).catch(() => {});
          return data;
        }
      }
      if (!res.ok && isJson) {
        const err = await res.json().catch(() => ({}));
        if (res.status === 404) {
          const fsUser = await findUserInFirestoreOrLocal(normalizedEmail);
          if (fsUser) {
            return { success: true, user: fsUser };
          }
        }
        if (err.error && !payload.autoCreateIfNotFound) {
          throw new Error(err.error);
        }
      }
    } catch (err: any) {
      // Do not fail with "Failed to fetch" - fall back to Firestore / verified Google session below
    }

    const fallbackUser = await findUserInFirestoreOrLocal(normalizedEmail);
    if (fallbackUser) {
      return { success: true, user: fallbackUser };
    }

    const newUser: User = {
      id: `pat-g-${Date.now()}`,
      name: payload.name || normalizedEmail.split('@')[0] || 'Healthcare User',
      email: normalizedEmail,
      phone: '+1 (555) 000-0000',
      role: normalizedEmail === 'aivirtualcare@gmail.com' ? 'admin' : 'patient',
      status: 'active',
      avatarUrl:
        payload.avatarUrl ||
        `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(payload.name || normalizedEmail)}`,
      createdAt: new Date().toISOString(),
    };
    syncUserToFirestore(newUser).catch(() => {});
    return { success: true, user: newUser };
  },

  async register(payload: any): Promise<{ success: boolean; user: User }> {
    const res = await fetchWithRetry('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Registration failed');
    }
    const data = await res.json();
    if (data?.user) {
      syncUserToFirestore(data.user).catch(() => {});
    }
    return data;
  },

  async login(email: string): Promise<{ success: boolean; user: User }> {
    const normalizedEmail = (email || '').trim().toLowerCase();
    try {
      const res = await fetchWithRetry('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        if (res.status === 404) {
          const fsUser = await findUserInFirestoreOrLocal(normalizedEmail);
          if (fsUser) {
            return { success: true, user: fsUser };
          }
        }
        throw new Error(err.error || 'Login failed');
      }
      return await res.json();
    } catch (err: any) {
      if (
        err?.message?.includes('Failed to fetch') ||
        err?.message?.includes('Network') ||
        err?.message?.includes('Load failed') ||
        err?.name === 'TypeError'
      ) {
        const fallbackUser = await findUserInFirestoreOrLocal(normalizedEmail);
        if (fallbackUser) {
          return { success: true, user: fallbackUser };
        }
      }
      throw err;
    }
  },

  async getAllUsers(role?: string): Promise<User[]> {
    try {
      const url = role ? `/api/users?role=${role}` : '/api/users';
      const res = await fetchWithRetry(url);
      if (res.ok) {
        const users = await res.json();
        if (Array.isArray(users)) indexUsersForFirestoreSync(users);
        return users;
      }
    } catch {
      // Fallback to Cloud Firestore if server is unreachable
    }
    const fsUsers = await fetchUsersFromFirestore();
    return role ? fsUsers.filter((u: any) => u.role === role) : fsUsers;
  },

  async getUserById(id: string): Promise<User> {
    const res = await fetchWithRetry(`/api/users/${id}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'User not found');
    }
    return res.json();
  },

  async updateUser(id: string, payload: any): Promise<{ success: boolean; user: User }> {
    const res = await fetchWithRetry(`/api/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to update profile');
    }
    const data = await res.json();
    if (data?.user) {
      syncUserToFirestore(data.user).catch(() => {});
    }
    return data;
  },

  async deleteUser(id: string): Promise<void> {
    const res = await fetchWithRetry(`/api/users/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to delete account');
    }
  },

  async getAdminDatabase(): Promise<any> {
    const res = await fetchWithRetry('/api/admin/database');
    return res.json();
  },

  async deleteDatabaseRecord(collection: string, id: string): Promise<void> {
    const res = await fetchWithRetry('/api/admin/database/delete-record', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ collection, id }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to delete record');
    }
  },

  async checkEmail(
    email: string,
    isGoogleAuthenticated: boolean = false,
    fallbackName?: string
  ): Promise<{ exists: boolean; user?: User | null }> {
    const normalized = (email || '').trim().toLowerCase();
    if (normalized === 'aivirtualcare@gmail.com') {
      try {
        const res = await fetchWithRetry(`/api/auth/check-email?email=${encodeURIComponent(normalized)}`, {}, 1);
        if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
          const data = await res.json();
          if (data?.exists && data?.user) return data;
        }
      } catch {}
      return { exists: true, user: { ...MASTER_ADMIN_FALLBACK_USER } };
    }

    let backendRespondedJson = false;
    try {
      const res = await fetchWithRetry(`/api/auth/check-email?email=${encodeURIComponent(normalized)}`, {}, 1);
      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        backendRespondedJson = true;
        const data = await res.json();
        // Trust the authoritative backend database response (including exists: false after a DB reset)
        return {
          exists: Boolean(data?.exists && data?.user),
          user: data?.exists && data?.user ? data.user : null,
        };
      }
    } catch {
      // Proceed to Cloud Firestore & local fallback only if backend is unreachable
    }

    // Fallback to Cloud Firestore or local cache ONLY when backend did not respond
    const fsUser = await findUserInFirestoreOrLocal(normalized);
    if (fsUser) {
      return { exists: true, user: fsUser };
    }

    // If the user just authenticated with Google Popup and the backend /api/* was intercepted by a proxy ("Failed to fetch"),
    // never block them with an error — allow direct Google portal entry
    if (isGoogleAuthenticated && !backendRespondedJson) {
      const fallbackGoogleUser: User = {
        id: `pat-g-${Date.now()}`,
        name: fallbackName || normalized.split('@')[0] || 'Healthcare User',
        email: normalized,
        phone: '+1 (555) 000-0000',
        role: 'patient',
        status: 'active',
        avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(fallbackName || normalized)}`,
        createdAt: new Date().toISOString(),
      };
      return { exists: true, user: fallbackGoogleUser };
    }

    return { exists: false, user: null };
  },

  async resetDatabase(): Promise<{ success: boolean; message: string }> {
    const res = await fetchWithRetry('/api/admin/database/reset', { method: 'POST' });
    if (!res.ok) throw new Error('Failed to reset database');
    const data = await res.json();

    // Clear stale browser caches for any non-admin user so previously registered emails can re-register cleanly
    if (typeof window !== 'undefined') {
      try {
        const storedRaw = localStorage.getItem('smarthealth_user_data');
        if (storedRaw) {
          const parsed = JSON.parse(storedRaw);
          const storedEmail = String(parsed?.email || '').trim().toLowerCase();
          if (storedEmail && storedEmail !== 'aivirtualcare@gmail.com') {
            localStorage.removeItem('smarthealth_user_data');
          }
        }
        const keysToRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (
            k &&
            (k.startsWith('shm_consultation_history_') ||
              k.startsWith('shm_passkey') ||
              k.startsWith('smarthealth_cached_'))
          ) {
            keysToRemove.push(k);
          }
        }
        keysToRemove.forEach((k) => localStorage.removeItem(k));
      } catch {
        // ignore storage errors
      }
    }

    broadcastEcosystemChange('all', { reset: true });
    return data;
  },

  async seedDemoDatabase(): Promise<{ success: boolean; message: string }> {
    const res = await fetchWithRetry('/api/admin/database/seed-demo', { method: 'POST' });
    if (!res.ok) throw new Error('Failed to seed demo database');
    return res.json();
  },

  async getAdminHospitals(): Promise<User[]> {
    const res = await fetchWithRetry('/api/admin/hospitals');
    const data = await res.json();
    if (Array.isArray(data)) indexUsersForFirestoreSync(data);
    return data;
  },

  async getHospitalDirectory(): Promise<any[]> {
    try {
      const res = await fetch('/api/hospitals/directory');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) indexUsersForFirestoreSync(data);
        return data;
      }
    } catch (e) {
      console.warn('Failed to fetch hospital directory, falling back:', e);
    }
    return this.getAdminHospitals();
  },

  async lookupPincode(pincode: string): Promise<any> {
    const res = await fetch(`/api/lookup/pincode/${pincode}`);
    if (!res.ok) throw new Error('Pincode not found');
    return res.json();
  },

  async reverseGeocode(lat: number, lon: number): Promise<any> {
    const res = await fetch(`/api/lookup/reverse-geocode?lat=${lat}&lon=${lon}`);
    if (!res.ok) throw new Error('Geocoding failed');
    return res.json();
  },

  async registerHospital(payload: any): Promise<{ success: boolean; hospital: User }> {
    const res = await fetch('/api/admin/hospitals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to register hospital');
    }
    const data = await res.json();
    if (data?.hospital) {
      syncUserToFirestore(data.hospital).catch(() => {});
      broadcastEcosystemChange('users', data.hospital);
    }
    return data;
  },

  async verifyHospital(id: string, action: 'approve' | 'reject' | 'hold', notes?: string): Promise<{ success: boolean; hospital: User; emailSent?: any }> {
    const res = await fetch(`/api/admin/hospitals/${id}/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, notes }),
    });
    if (!res.ok) throw new Error('Failed to update hospital verification');
    const data = await res.json();
    if (data?.hospital) {
      syncUserToFirestore(data.hospital).catch(() => {});
      broadcastEcosystemChange('approvals', data.hospital);
    }
    return data;
  },

  async adminVerifyDoctor(id: string, action: 'approve' | 'reject' | 'hold', notes?: string): Promise<{ success: boolean; doctor: User; emailSent?: any }> {
    const res = await fetch(`/api/admin/doctors/${id}/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, notes }),
    });
    if (!res.ok) throw new Error('Failed to update doctor verification');
    const data = await res.json();
    if (data?.doctor) {
      syncUserToFirestore(data.doctor).catch(() => {});
      broadcastEcosystemChange('approvals', data.doctor);
    }
    return data;
  },

  async updateUserStatus(id: string, status: 'active' | 'suspended'): Promise<{ success: boolean; user: User }> {
    const res = await fetch(`/api/admin/users/${id}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error('Failed to update user status');
    const data = await res.json();
    if (data?.user) {
      syncUserToFirestore(data.user).catch(() => {});
      broadcastEcosystemChange('users', data.user);
    }
    return data;
  },

  async getHealthcareItems(): Promise<HealthcareItem[]> {
    const res = await fetch('/api/admin/items');
    return res.json();
  },

  async addHealthcareItem(item: Partial<HealthcareItem>): Promise<{ success: boolean; item: HealthcareItem }> {
    const res = await fetch('/api/admin/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    if (!res.ok) throw new Error('Failed to add healthcare item');
    const data = await res.json();
    if (data?.item) {
      syncHealthcareItemToFirestore(data.item).catch(() => {});
      broadcastEcosystemChange('users', data.item);
    }
    return data;
  },

  async deleteHealthcareItem(id: string): Promise<void> {
    await fetch(`/api/admin/items/${id}`, { method: 'DELETE' });
    broadcastEcosystemChange('users', { deletedItemId: id });
  },

  // Hospital
  async getHospitalDoctors(hospitalId: string): Promise<User[]> {
    const res = await fetch(`/api/hospitals/${hospitalId}/doctors`);
    const data = await res.json();
    if (Array.isArray(data)) indexUsersForFirestoreSync(data);
    return data;
  },

  async approveDoctor(
    hospitalId: string,
    doctorId: string,
    action: 'approve' | 'reject' | 'hold' | 'unhold',
    reason?: string
  ): Promise<{ success: boolean; doctor: User }> {
    const res = await fetch(`/api/hospitals/${hospitalId}/doctors/${doctorId}/approval`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, reason }),
    });
    if (!res.ok) throw new Error('Failed to update doctor approval');
    const data = await res.json();
    if (data?.doctor) {
      syncUserToFirestore(data.doctor).catch(() => {});
      broadcastEcosystemChange('approvals', data.doctor);
    }
    return data;
  },

  // Doctor Hospital Transfers
  async getHospitalTransferRequests(hospitalId: string): Promise<DoctorTransferRequest[]> {
    const res = await fetch(`/api/hospitals/${hospitalId}/transfer-requests`);
    return res.json();
  },

  async respondDoctorTransfer(
    hospitalId: string,
    requestId: string,
    action: 'accept' | 'reject',
    notes?: string
  ): Promise<{ success: boolean; transfer: DoctorTransferRequest; doctor?: User }> {
    const res = await fetch(`/api/hospitals/${hospitalId}/transfer-requests/${requestId}/respond`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, notes }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to respond to transfer request');
    }
    return res.json();
  },

  async requestDoctorTransfer(
    doctorId: string,
    targetHospitalId: string,
    reason: string
  ): Promise<{ success: boolean; transferRequest: DoctorTransferRequest }> {
    const res = await fetch(`/api/doctors/${doctorId}/request-transfer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetHospitalId, reason }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to request hospital transfer');
    }
    return res.json();
  },

  async getDoctorTransferStatus(doctorId: string): Promise<DoctorTransferRequest[]> {
    const res = await fetch(`/api/doctors/${doctorId}/transfer-status`);
    return res.json();
  },

  async requestDoctorEmailChange(
    doctorId: string,
    newEmail: string,
    reason: string
  ): Promise<{ success: boolean; message: string; pendingEmailChange: any }> {
    const res = await fetch(`/api/doctors/${doctorId}/request-email-change`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newEmail, reason }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to submit medical email change request');
    }
    return res.json();
  },

  async approveDoctorEmailChange(
    hospitalId: string,
    doctorId: string,
    action: 'approve' | 'reject',
    notes?: string
  ): Promise<{ success: boolean; message: string; doctor?: User }> {
    const res = await fetch(`/api/hospitals/${hospitalId}/doctors/${doctorId}/email-change-approval`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, notes }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to process email change');
    }
    return res.json();
  },

  // Doctors
  async getApprovedDoctors(specialization?: string, hospitalId?: string): Promise<User[]> {
    let url = '/api/doctors';
    const params = new URLSearchParams();
    if (specialization) params.append('specialization', specialization);
    if (hospitalId) params.append('hospitalId', hospitalId);
    if (params.toString()) url += `?${params.toString()}`;
    const res = await fetch(url);
    const data = await res.json();
    if (Array.isArray(data)) indexUsersForFirestoreSync(data);
    return data;
  },

  async getDoctorAppointments(doctorId: string): Promise<Appointment[]> {
    const res = await fetch(`/api/doctors/${doctorId}/appointments`);
    return res.json();
  },

  async updateAppointmentStatus(
    doctorId: string,
    appointmentId: string,
    status: 'approved' | 'rejected' | 'completed',
    rejectionReason?: string,
    treatmentCode?: string
  ): Promise<{ success: boolean; appointment: Appointment }> {
    const res = await fetch(`/api/doctors/${doctorId}/appointments/${appointmentId}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, rejectionReason, treatmentCode }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to update appointment');
    }
    const data = await res.json();
    if (data?.appointment) {
      syncAppointmentToFirestore(data.appointment).catch(() => {});
      broadcastEcosystemChange('appointments', data.appointment);
    }
    return data;
  },

  async getSentEmails(to?: string): Promise<any[]> {
    const url = to ? `/api/notifications/emails?to=${encodeURIComponent(to)}` : '/api/notifications/emails';
    const res = await fetch(url);
    return res.json();
  },

  async updateDoctorLeave(doctorId: string, date: string, action: 'add' | 'remove'): Promise<{ success: boolean; leaveDates: string[] }> {
    const res = await fetch(`/api/doctors/${doctorId}/leave`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, action }),
    });
    if (!res.ok) throw new Error('Failed to update leave dates');
    return res.json();
  },

  async requestDoctorLeave(
    doctorId: string,
    leave: { startDate: string; endDate: string; daysCount: number; reason: string }
  ): Promise<{ success: boolean; message: string; leaveRequest: any }> {
    const res = await fetch(`/api/doctors/${doctorId}/leaves/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(leave),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to submit leave request');
    }
    const data = await res.json();
    if (data?.leaveRequest) {
      syncDoctorLeaveToFirestore(data.leaveRequest).catch(() => {});
      broadcastEcosystemChange('approvals', data.leaveRequest);
    }
    return data;
  },

  async getHospitalLeaveRequests(hospitalId: string): Promise<any[]> {
    const res = await fetch(`/api/hospitals/${hospitalId}/leaves`);
    return res.json();
  },

  async respondDoctorLeaveRequest(
    hospitalId: string,
    leaveId: string,
    action: 'approve' | 'reject',
    responseNotes?: string
  ): Promise<{ success: boolean; leave: any; leaveDates: string[] }> {
    const res = await fetch(`/api/hospitals/${hospitalId}/leaves/${leaveId}/respond`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, responseNotes }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to respond to leave request');
    }
    const data = await res.json();
    if (data?.leave) {
      syncDoctorLeaveToFirestore(data.leave).catch(() => {});
      broadcastEcosystemChange('approvals', data.leave);
    }
    return data;
  },

  async updateDoctorSurgeryStatus(
    doctorId: string,
    inSurgery: boolean,
    surgeryNotes?: string
  ): Promise<{ success: boolean; inSurgery: boolean; surgeryNotes?: string; message: string }> {
    const res = await fetch(`/api/doctors/${doctorId}/surgery-status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inSurgery, surgeryNotes }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to update surgery status');
    }
    return res.json();
  },

  async updateDoctorSlots(
    doctorId: string,
    customSlotTimings: string[]
  ): Promise<{ success: boolean; customSlotTimings: string[]; message: string }> {
    const res = await fetch(`/api/doctors/${doctorId}/slots`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customSlotTimings }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to update slot timings');
    }
    return res.json();
  },

  async doctorRegisterPatient(doctorId: string, payload: any): Promise<{ success: boolean; patient: User; password?: string; emailSent?: any; message: string }> {
    const res = await fetch(`/api/doctors/${doctorId}/register-patient`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to register patient');
    }
    return res.json();
  },

  // Patient Appointments & Prescriptions
  async bookAppointment(payload: Partial<Appointment>): Promise<{ success: boolean; appointment: Appointment }> {
    const res = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to book appointment');
    }
    const data = await res.json();
    if (data?.appointment) {
      syncAppointmentToFirestore(data.appointment).catch(() => {});
      broadcastEcosystemChange('appointments', data.appointment);
    }
    return data;
  },

  async getPatientAppointments(patientId: string): Promise<Appointment[]> {
    const res = await fetch(`/api/appointments/patient/${patientId}`);
    return res.json();
  },

  async getDoctorBookedSlots(doctorId: string, date?: string): Promise<{ doctorId: string; date: string | null; bookedSlots: { date: string; timeSlot: string; status: string; appointmentId: string }[] }> {
    const query = date ? `?date=${encodeURIComponent(date)}` : '';
    const res = await fetch(`/api/doctors/${doctorId}/booked-slots${query}`);
    if (!res.ok) return { doctorId, date: date || null, bookedSlots: [] };
    return res.json();
  },

  async cancelAppointmentWithCode(
    appointmentId: string,
    verificationCode: string,
    reason?: string,
    doctorId?: string
  ): Promise<{ success: boolean; message: string; appointment: Appointment }> {
    const res = await fetch(`/api/appointments/${appointmentId}/cancel-with-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verificationCode, reason, doctorId }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to cancel appointment with verification code');
    }
    const data = await res.json();
    if (data?.appointment) {
      syncAppointmentToFirestore(data.appointment).catch(() => {});
      broadcastEcosystemChange('appointments', data.appointment);
    }
    return data;
  },

  async createPrescription(payload: Partial<Prescription>): Promise<{ success: boolean; prescription: Prescription; followUpAppointment?: Appointment }> {
    const res = await fetch('/api/prescriptions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to create prescription');
    const data = await res.json();
    if (data?.prescription) {
      syncPrescriptionToFirestore(data.prescription).catch(() => {});
      broadcastEcosystemChange('prescriptions', data.prescription);
    }
    if (data?.followUpAppointment) {
      syncAppointmentToFirestore(data.followUpAppointment).catch(() => {});
      broadcastEcosystemChange('appointments', data.followUpAppointment);
    }
    return data;
  },

  async getPatientPrescriptions(patientId: string): Promise<Prescription[]> {
    const res = await fetch(`/api/prescriptions/patient/${patientId}`);
    return res.json();
  },

  async getDoctorPrescriptions(doctorId: string): Promise<Prescription[]> {
    const res = await fetch(`/api/prescriptions/doctor/${doctorId}`);
    if (!res.ok) return [];
    return res.json();
  },

  // IoT Readings
  async submitIoTReading(reading: Partial<IoTReading>): Promise<{ success: boolean; reading: IoTReading }> {
    const res = await fetch('/api/iot/readings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reading),
    });
    if (!res.ok) throw new Error('Failed to submit reading');
    const data = await res.json();
    if (data?.reading) {
      syncIoTReadingToFirestore(data.reading).catch(() => {});
      broadcastEcosystemChange('vitals', data.reading);
    }
    return data;
  },

  async getPatientIoTReadings(patientId: string): Promise<IoTReading[]> {
    const res = await fetch(`/api/iot/readings/patient/${patientId}`);
    return res.json();
  },

  // Driver Safety
  async submitDriverSafetyReading(reading: Partial<DriverSafetyReading>): Promise<{ success: boolean; reading: DriverSafetyReading }> {
    const res = await fetch('/api/iot/driver-safety', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reading),
    });
    if (!res.ok) throw new Error('Failed to record driver telemetry');
    const data = await res.json();
    if (data?.reading) {
      syncDriverReadingToFirestore(data.reading).catch(() => {});
      broadcastEcosystemChange('driver', data.reading);
    }
    return data;
  },

  async getDriverReadings(driverId: string): Promise<DriverSafetyReading[]> {
    const res = await fetch(`/api/iot/driver-safety/${driverId}`);
    return res.json();
  },

  // Emergency SOS
  async triggerEmergency(payload: Partial<EmergencyAlert>): Promise<{ success: boolean; alert: EmergencyAlert }> {
    const res = await fetch('/api/emergency/trigger', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to trigger emergency alert');
    const data = await res.json();
    if (data?.alert) {
      syncEmergencyToFirestore(data.alert).catch(() => {});
      broadcastEcosystemChange('emergencies', data.alert);
    }
    return data;
  },

  async getEmergencyAlerts(params?: { hospitalId?: string; doctorId?: string; patientId?: string }): Promise<EmergencyAlert[]> {
    let url = '/api/emergency/alerts';
    if (params) {
      const q = new URLSearchParams();
      if (params.hospitalId) q.append('hospitalId', params.hospitalId);
      if (params.doctorId) q.append('doctorId', params.doctorId);
      if (params.patientId) q.append('patientId', params.patientId);
      if (q.toString()) url += `?${q.toString()}`;
    }
    const res = await fetch(url);
    return res.json();
  },

  async updateEmergencyAlertStatus(id: string, status: 'acknowledged' | 'resolved'): Promise<{ success: boolean; alert: EmergencyAlert }> {
    const res = await fetch(`/api/emergency/alerts/${id}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error('Failed to update alert');
    const data = await res.json();
    if (data?.alert) {
      syncEmergencyToFirestore(data.alert).catch(() => {});
      broadcastEcosystemChange('emergencies', data.alert);
    }
    return data;
  },

  // Patient Clinical Pathways & Management
  async updateCarePathway(patientId: string, pathway: string): Promise<{ success: boolean; carePathway: string }> {
    const res = await fetch(`/api/patients/${patientId}/care-pathway`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pathway }),
    });
    if (!res.ok) throw new Error('Failed to update care pathway');
    return res.json();
  },

  async updateEmergencyContacts(patientId: string, contacts: any[]): Promise<{ success: boolean; contacts: any[] }> {
    const res = await fetch(`/api/patients/${patientId}/emergency-contacts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contacts }),
    });
    if (!res.ok) throw new Error('Failed to update emergency contacts');
    return res.json();
  },

  async updateDailyMedications(patientId: string, medications: any[]): Promise<{ success: boolean; dailyMedications: any[] }> {
    const res = await fetch(`/api/patients/${patientId}/medications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ medications }),
    });
    if (!res.ok) throw new Error('Failed to update medications');
    return res.json();
  },

  async toggleDailyMedication(patientId: string, medId: string): Promise<{ success: boolean; medication: any }> {
    const res = await fetch(`/api/patients/${patientId}/medications/${medId}/toggle`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Failed to toggle medication');
    return res.json();
  },

  // Gemini Smart Appointment Assistant
  async askAppointmentAssistant(requirement: string, patientId?: string, audioBase64?: string, mimeType?: string): Promise<any> {
    const res = await fetch('/api/gemini/appointment-assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requirement, patientId, audioBase64, mimeType }),
    });
    if (!res.ok) throw new Error('Failed to get Gemini recommendation');
    return res.json();
  },

  // Doctor Leave Requests
  async getDoctorLeaves(doctorId: string): Promise<DoctorLeaveRequest[]> {
    const res = await fetch(`/api/doctors/${doctorId}/leaves`);
    if (!res.ok) return [];
    return res.json();
  },

  async submitDoctorLeave(
    doctorId: string,
    leaveData: { startDate: string; endDate: string; daysCount: number; reason: string }
  ): Promise<{ success: boolean; leave: DoctorLeaveRequest; message: string }> {
    const res = await fetch(`/api/doctors/${doctorId}/leaves`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(leaveData),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to submit leave request');
    }
    const data = await res.json();
    if (data?.leave) {
      syncDoctorLeaveToFirestore(data.leave).catch(() => {});
      broadcastEcosystemChange('approvals', data.leave);
    }
    return data;
  },

  async getHospitalDoctorLeaves(hospitalId: string): Promise<DoctorLeaveRequest[]> {
    const res = await fetch(`/api/hospitals/${hospitalId}/doctor-leaves`);
    if (!res.ok) return [];
    return res.json();
  },

  async respondDoctorLeave(
    hospitalId: string,
    leaveId: string,
    status: 'approved' | 'rejected',
    responseNotes?: string
  ): Promise<{ success: boolean; leave: DoctorLeaveRequest; message: string }> {
    const res = await fetch(`/api/hospitals/${hospitalId}/doctor-leaves/${leaveId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, responseNotes }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to respond to leave request');
    }
    const data = await res.json();
    if (data?.leave) {
      syncDoctorLeaveToFirestore(data.leave).catch(() => {});
      broadcastEcosystemChange('approvals', data.leave);
    }
    return data;
  },

  async updateDoctorLeaveQuota(
    hospitalId: string,
    doctorId: string,
    maxLeaveAllowance: number
  ): Promise<{ success: boolean; maxLeaveAllowance: number; message: string }> {
    const res = await fetch(`/api/hospitals/${hospitalId}/doctors/${doctorId}/leave-quota`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ maxLeaveAllowance }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to update leave allowance');
    }
    return res.json();
  },

  // Doctor Surgery Mode & Slot Timings
  async updateDoctorSurgerySlots(
    doctorId: string,
    data: { inSurgery?: boolean; surgeryNotes?: string; customSlotTimings?: string[] }
  ): Promise<{ success: boolean; doctor: User; message: string }> {
    const res = await fetch(`/api/doctors/${doctorId}/surgery-slots`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to update surgery / slot timings');
    }
    return res.json();
  },

  // Automated Urgent Surgery Mode Toggle & Conflicting Appointment Reassignment Workflow
  async toggleDoctorSurgeryMode(
    doctorId: string,
    params: { active: boolean; surgeryDate?: string; notes?: string }
  ): Promise<{
    success: boolean;
    inSurgery: boolean;
    targetDate?: string;
    nextAvailableDate?: string;
    conflictingCount?: number;
    reassignedAppointments?: any[];
    doctor?: User;
    message: string;
  }> {
    const res = await fetch(`/api/doctors/${doctorId}/surgery-mode/auto-reschedule`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to toggle surgery mode');
    }
    return res.json();
  },

  // Hospital: Set Doctor Consultation Fee
  async updateDoctorConsultationFee(
    hospitalId: string,
    doctorId: string,
    consultationFee: number
  ): Promise<{ success: boolean; doctor: User; consultationFee: number; message: string }> {
    const res = await fetch(`/api/hospitals/${hospitalId}/doctors/${doctorId}/consultation-fee`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ consultationFee }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to update consultation fee');
    }
    return res.json();
  },

  // Hospital: Update Hospital Logo
  async updateHospitalLogo(
    hospitalId: string,
    logoUrl: string
  ): Promise<{ success: boolean; hospital: User; logoUrl: string; message: string }> {
    const res = await fetch(`/api/hospitals/${hospitalId}/logo`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ logoUrl }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to update hospital logo');
    }
    return res.json();
  },

  // Hospital: Onboard a New Doctor directly
  async hospitalOnboardDoctor(
    hospitalId: string,
    doctorData: any
  ): Promise<{ success: boolean; doctor: User; password?: string; emailSent?: any; message: string }> {
    const res = await fetch(`/api/hospitals/${hospitalId}/onboard-doctor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(doctorData),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to onboard doctor');
    }
    return res.json();
  },

  // Hospital: Update Hospital Settings
  async updateHospitalSettings(
    hospitalId: string,
    settings: any
  ): Promise<{ success: boolean; hospital: User; message: string }> {
    const res = await fetch(`/api/hospitals/${hospitalId}/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to update hospital settings');
    }
    return res.json();
  },

  // Auth: Change Password via Old Password or OTP
  async changePassword(
    payload: {
      userId?: string;
      email?: string;
      method: 'password' | 'otp';
      oldPassword?: string;
      newPassword: string;
      otp?: string;
    }
  ): Promise<{ success: boolean; message: string }> {
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to change password');
    }
    return res.json();
  },

  // Hospital or Admin: Full Doctor Details & Visited Patients
  async getDoctorFullDetails(
    hospitalIdOrDoctorId: string,
    doctorId?: string
  ): Promise<{ doctor: User; appointments: Appointment[]; prescriptions: Prescription[]; leaves: DoctorLeaveRequest[]; patientsCount: number }> {
    const url = doctorId
      ? `/api/hospitals/${hospitalIdOrDoctorId}/doctors/${doctorId}/full-details`
      : `/api/admin/doctors/${hospitalIdOrDoctorId}/full-details`;
    const res = await fetch(url);
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to fetch doctor full details');
    }
    return res.json();
  },

  // Doctor: Mark Appointment as Missed (No-Show)
  async markAppointmentMissed(
    doctorId: string,
    appointmentId: string
  ): Promise<{ success: boolean; appointment: Appointment; patientScore: number; message: string }> {
    const res = await fetch(`/api/doctors/${doctorId}/appointments/${appointmentId}/mark-missed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to mark appointment as missed');
    }
    return res.json();
  },

  // Patient selects doctor & sends patient request
  async requestDoctorAssignment(
    patientId: string,
    doctorId: string,
    message?: string
  ): Promise<{ success: boolean; request: any; message: string }> {
    const res = await fetch(`/api/patients/${patientId}/choose-doctor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doctorId, message }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to submit doctor request');
    }
    const data = await res.json();
    if (data?.request) {
      syncPatientRequestToFirestore(data.request).catch(() => {});
      broadcastEcosystemChange('approvals', data.request);
    }
    return data;
  },

  // Doctor gets incoming patient requests
  async getDoctorPatientRequests(doctorId: string): Promise<any[]> {
    const res = await fetch(`/api/doctors/${doctorId}/patient-requests`);
    if (!res.ok) return [];
    return res.json();
  },

  // Patient gets their own doctor requests
  async getPatientDoctorRequests(patientId: string): Promise<PatientDoctorRequest[]> {
    const res = await fetch(`/api/patients/${patientId}/doctor-requests`);
    if (!res.ok) return [];
    return res.json();
  },

  // Doctor accepts or declines patient request (with capacity of 10-15 patients)
  async respondDoctorPatientRequest(
    doctorId: string,
    requestId: string,
    action: 'accept' | 'decline'
  ): Promise<{ success: boolean; message: string; request: any; doctorQuota?: any }> {
    const res = await fetch(`/api/doctors/${doctorId}/patient-requests/${requestId}/respond`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to respond to patient request');
    }
    const data = await res.json();
    if (data?.request) {
      syncPatientRequestToFirestore(data.request).catch(() => {});
      broadcastEcosystemChange('approvals', data.request);
    }
    return data;
  },

  // Patient purchases IoT Kit from app store with payment checkout
  async purchaseIoTKit(
    patientId: string,
    itemId: string,
    paymentData?: {
      paymentMethod?: string;
      shippingAddress?: string;
      patientPhone?: string;
      amount?: number;
    }
  ): Promise<{ success: boolean; message: string; connectedDevices: string[]; user: User; paymentOrder?: KitPaymentOrder }> {
    const res = await fetch(`/api/patients/${patientId}/purchase-iot-kit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId, ...paymentData }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to purchase IoT kit');
    }
    return res.json();
  },

  // Admin gets all received payments for healthcare kit orders
  async getAdminKitPayments(): Promise<KitPaymentOrder[]> {
    const res = await fetch('/api/admin/payments');
    if (!res.ok) return [];
    return res.json();
  },

  // Admin updates payment / order fulfillment status
  async updateKitPaymentStatus(
    paymentId: string,
    updates: { paymentStatus?: string; fulfillmentStatus?: string; trackingNumber?: string; adminNotes?: string }
  ): Promise<{ success: boolean; message: string; order: KitPaymentOrder }> {
    const res = await fetch(`/api/admin/payments/${paymentId}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to update payment status');
    }
    return res.json();
  },

  // Patient permanent lock for emergency hospital & doctor routing
  async setEmergencyRouting(
    patientId: string,
    hospitalId: string,
    doctorId?: string
  ): Promise<{ success: boolean; message: string; user: User }> {
    const res = await fetch(`/api/patients/${patientId}/emergency-routing`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hospitalId, doctorId }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to set emergency routing');
    }
    return res.json();
  },

  // Doctor: Schedule planned surgery (at least 7 days ahead)
  async schedulePlannedSurgery(
    doctorId: string,
    surgery: { date: string; timeSlot: string; procedureName: string; operatingTheater?: string; notes?: string }
  ): Promise<{ success: boolean; message: string; surgery: any }> {
    const res = await fetch(`/api/doctors/${doctorId}/surgeries/schedule`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(surgery),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to schedule surgery');
    }
    return res.json();
  },

  // Doctor: Urgent Surgery Mode - Reschedule tomorrow's or urgent day's appointments
  async rescheduleUrgentSurgeryAppointments(
    doctorId: string,
    payload: { surgeryDate: string; newDate: string; newTimeSlot?: string; notes?: string }
  ): Promise<{ success: boolean; message: string; rescheduledCount: number; appointments: Appointment[] }> {
    const res = await fetch(`/api/doctors/${doctorId}/surgery-mode/reschedule-appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to reschedule appointments');
    }
    return res.json();
  },

  // Doctor: Get treated / completed patients list
  async getDoctorTreatedPatients(doctorId: string): Promise<any[]> {
    const res = await fetch(`/api/doctors/${doctorId}/treated-patients`);
    if (!res.ok) return [];
    return res.json();
  },

  // Doctor: Verify patient health condition
  async verifyPatientHealth(
    doctorId: string,
    patientId: string,
    verification: { status: 'clear' | 'observation' | 'critical'; notes: string }
  ): Promise<{ success: boolean; message: string; verification: any }> {
    const res = await fetch(`/api/doctors/${doctorId}/verify-patient-health/${patientId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(verification),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to verify patient health');
    }
    return res.json();
  },

  // ==========================================
  // Hospital Lab Tests & Doctor Diagnostic Orders
  // ==========================================

  // Hospital: Get available lab tests
  async getHospitalLabTests(hospitalId: string): Promise<{ success: boolean; availableLabTests: string[] }> {
    const res = await fetch(`/api/hospitals/${hospitalId}/lab-tests`);
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to fetch hospital lab tests');
    }
    return res.json();
  },

  // Hospital: Update available lab tests
  async updateHospitalLabTests(hospitalId: string, availableLabTests: string[]): Promise<{ success: boolean; message: string; availableLabTests: string[] }> {
    const res = await fetch(`/api/hospitals/${hospitalId}/lab-tests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ availableLabTests }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to update hospital lab tests');
    }
    return res.json();
  },

  // Lab Test Orders: Query by hospital, doctor, or patient
  async getLabTestOrders(params?: { hospitalId?: string; doctorId?: string; patientId?: string }): Promise<LabTestOrder[]> {
    const query = new URLSearchParams();
    if (params?.hospitalId) query.set('hospitalId', params.hospitalId);
    if (params?.doctorId) query.set('doctorId', params.doctorId);
    if (params?.patientId) query.set('patientId', params.patientId);
    const res = await fetch(`/api/lab-tests?${query.toString()}`);
    if (!res.ok) return [];
    return res.json();
  },

  // Doctor: Order lab tests for a patient
  async orderLabTests(payload: {
    patientId: string;
    doctorId: string;
    testNames: string[];
    clinicalIndication?: string;
  }): Promise<{ success: boolean; message: string; order: LabTestOrder }> {
    const res = await fetch('/api/lab-tests/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to order lab tests');
    }
    return res.json();
  },

  async orderLabTest(payload: {
    patientId: string;
    doctorId: string;
    testNames: string[];
    clinicalIndication?: string;
  }): Promise<{ success: boolean; message: string; order: LabTestOrder }> {
    return this.orderLabTests(payload);
  },

  // Hospital or Doctor: Mark lab test complete
  async completeLabTest(orderId: string, reportNotes?: string): Promise<{ success: boolean; message: string; order: LabTestOrder }> {
    const res = await fetch(`/api/lab-tests/${orderId}/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reportNotes }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to mark lab test complete');
    }
    return res.json();
  },

  // Doctor: Book 100% Free Follow-Up Appointment after Lab Test
  async bookFreeFollowUp(orderId: string, payload: {
    date: string;
    timeSlot: string;
    followUpNotes?: string;
  }): Promise<{ success: boolean; message: string; appointment: Appointment; order: LabTestOrder }> {
    const res = await fetch(`/api/lab-tests/${orderId}/free-followup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to book free follow-up appointment');
    }
    return res.json();
  },

  // Doctor: Refer Patient to another Specialist & Book Appointment
  async referPatientToDoctor(payload: {
    patientId: string;
    referringDoctorId: string;
    targetDoctorId: string;
    date: string;
    timeSlot: string;
    referralReason: string;
  }): Promise<{ success: boolean; message: string; appointment: Appointment }> {
    const res = await fetch('/api/doctors/refer-patient', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to refer patient');
    }
    return res.json();
  },

  // Contact Support Desk Ticket Submission
  async submitSupportTicket(payload: {
    name: string;
    email: string;
    category: string;
    message: string;
    passcode?: string;
  }): Promise<{ success: boolean; ticketId: string; submittedAt: string; category: string; message: string }> {
    const res = await fetchWithRetry('/api/support', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to submit support ticket');
    }
    return res.json();
  },
};

