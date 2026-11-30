import { User, UserDocument } from '../types';

/**
 * Pure, standalone identity normalization helpers (High Cohesion / Low Coupling).
 * Ensures Hospital users always have synchronized `name` <-> `hospitalProfile.hospitalName`
 * and `avatarUrl` <-> `hospitalProfile.logoUrl` across Banner, Header, ProfileModal, and Settings.
 */
export function getHospitalDisplayName(user: User | null | undefined): string {
  if (!user) return '';
  return (user.hospitalProfile?.hospitalName || user.name || '').trim();
}

export function getHospitalDisplayLogo(user: User | null | undefined): string {
  if (!user) return '';
  const logo = user.hospitalProfile?.logoUrl || user.avatarUrl || '';
  if (!logo || logo.includes('[stored-on-server-storage]')) return '';
  return logo;
}

export function syncHospitalIdentityFields(
  baseUser: User,
  updates: Partial<User>
): User {
  const merged: User = {
    ...baseUser,
    ...updates,
  };

  if (merged.role === 'hospital') {
    const incomingProfile: Partial<NonNullable<User['hospitalProfile']>> = updates.hospitalProfile || {};
    const existingProfile = baseUser.hospitalProfile || ({} as NonNullable<User['hospitalProfile']>);

    const nameExplicitlyChanged =
      typeof updates.name === 'string' &&
      updates.name.trim() !== '' &&
      updates.name.trim() !== (baseUser.name || '').trim();

    const hospNameExplicitlyChanged =
      typeof incomingProfile.hospitalName === 'string' &&
      incomingProfile.hospitalName.trim() !== '' &&
      incomingProfile.hospitalName.trim() !== (existingProfile.hospitalName || '').trim();

    const resolvedName = hospNameExplicitlyChanged
      ? incomingProfile.hospitalName!.trim()
      : nameExplicitlyChanged
      ? updates.name!.trim()
      : (incomingProfile.hospitalName || updates.name || existingProfile.hospitalName || baseUser.name || '').trim();

    const avatarExplicitlyChanged =
      typeof updates.avatarUrl === 'string' &&
      updates.avatarUrl.trim() !== '' &&
      updates.avatarUrl.trim() !== (baseUser.avatarUrl || '').trim();

    const logoExplicitlyChanged =
      typeof incomingProfile.logoUrl === 'string' &&
      incomingProfile.logoUrl.trim() !== '' &&
      incomingProfile.logoUrl.trim() !== (existingProfile.logoUrl || '').trim();

    const resolvedLogo = logoExplicitlyChanged
      ? incomingProfile.logoUrl!.trim()
      : avatarExplicitlyChanged
      ? updates.avatarUrl!.trim()
      : (incomingProfile.logoUrl || updates.avatarUrl || existingProfile.logoUrl || baseUser.avatarUrl || '').trim();

    merged.name = resolvedName || merged.name;
    if (resolvedLogo) {
      merged.avatarUrl = resolvedLogo;
    }
    merged.hospitalProfile = {
      ...existingProfile,
      ...incomingProfile,
      hospitalName: resolvedName || existingProfile.hospitalName || merged.name,
      ...(resolvedLogo ? { logoUrl: resolvedLogo } : {}),
    };
  }

  return merged;
}

/**
 * Compresses an uploaded image File into a crisp, compact Data URL (<= ~100KB)
 * so hospital logos and user avatars render immediately AND persist cleanly
 * to both Express storage and Cloud Firestore without hitting size limits.
 */
export async function compressImageFileToDataUrl(
  file: File,
  maxDimension: number = 512,
  quality: number = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const rawDataUrl = String(reader.result || '');
      if (!rawDataUrl) {
        reject(new Error('Empty image data.'));
        return;
      }
      // Small images or SVGs don't need canvas re-encoding
      if (file.type === 'image/svg+xml' || rawDataUrl.length < 95_000) {
        resolve(rawDataUrl);
        return;
      }

      const img = new window.Image();
      img.onerror = () => resolve(rawDataUrl);
      img.onload = () => {
        try {
          let width = img.naturalWidth || img.width;
          let height = img.naturalHeight || img.height;
          if (width > maxDimension || height > maxDimension) {
            const ratio = Math.min(maxDimension / width, maxDimension / height);
            width = Math.max(1, Math.round(width * ratio));
            height = Math.max(1, Math.round(height * ratio));
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawDataUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
          let compressed = canvas.toDataURL(outputType, quality);
          if (compressed.length > 130_000) {
            compressed = canvas.toDataURL('image/jpeg', 0.72);
          }
          resolve(compressed);
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Collects all uploaded registration & credential documents for any user (doctor/hospital/patient)
 * into a unified, deduplicated array for audit modals.
 */
export function collectUserUploadedDocuments(user: User | null | undefined): UserDocument[] {
  if (!user) return [];
  const docs: UserDocument[] = [];
  const seenUrls = new Set<string>();

  const pushDoc = (doc: UserDocument) => {
    if (!doc.url || doc.url.includes('[stored-on-server-storage]')) return;
    const key = `${doc.name}-${doc.url.slice(0, 80)}`;
    if (seenUrls.has(key)) return;
    seenUrls.add(key);
    docs.push(doc);
  };

  if (Array.isArray(user.uploadedDocuments)) {
    user.uploadedDocuments.forEach((d) => {
      if (d && d.url) pushDoc(d);
    });
  }

  if (user.doctorProfile?.registrationCertificateUrl) {
    pushDoc({
      id: `doc-cert-${user.id}`,
      name: 'Medical Council Registration Certificate',
      type: 'medical_license',
      url: user.doctorProfile.registrationCertificateUrl,
      uploadedAt: user.createdAt || new Date().toISOString(),
    });
  }

  if (user.patientProfile?.aadharDocumentUrl) {
    pushDoc({
      id: `doc-aadhar-${user.id}`,
      name: user.patientProfile.aadharDocumentName || 'Aadhaar Identity Card',
      type: 'aadhar',
      url: user.patientProfile.aadharDocumentUrl,
      uploadedAt: user.createdAt || new Date().toISOString(),
    });
  }

  return docs;
}
