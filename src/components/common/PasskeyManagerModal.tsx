import React, { useState, useEffect } from 'react';
import {
  KeyRound,
  X,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  RefreshCw,
  Trash2,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import {
  isPasskeyEligibleRole,
  getPasskeyForUser,
  registerUserPasskey,
  removeUserPasskey,
  StoredPasskeyRecord,
} from '../../utils/security';
import { User } from '../../types';

interface PasskeyManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
}

export const PasskeyManagerModal: React.FC<PasskeyManagerModalProps> = ({
  isOpen,
  onClose,
  user,
}) => {
  const [passkeyRecord, setPasskeyRecord] = useState<StoredPasskeyRecord | null>(null);
  const [customCode, setCustomCode] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (isOpen && user?.email) {
      setPasskeyRecord(getPasskeyForUser(user.email));
      setStatusMessage(null);
      setErrorMessage(null);
    }
  }, [isOpen, user]);

  // Strictly available ONLY for Doctors and Patients (Never for Hospitals or Admin)
  if (!isOpen || !user || !isPasskeyEligibleRole(user.role)) {
    return null;
  }

  const handleCreateOrRotatePasskey = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const cleanedCustom = customCode.replace(/[^a-zA-Z]/g, '').toUpperCase();
    if (customCode.trim() && cleanedCustom.length < 4) {
      setErrorMessage('If specifying a custom Passkey, please enter at least 4 letters.');
      return;
    }

    setIsCreating(true);
    try {
      const created = await registerUserPasskey(
        user.email,
        user.name,
        user.role,
        cleanedCustom || undefined
      );
      setPasskeyRecord(created);
      setCustomCode('');
      setStatusMessage(
        'Passkey activated for your account. You can now sign in rapidly using your Passkey.'
      );
    } catch (err: any) {
      setErrorMessage(err.message || 'Could not register Passkey.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleRevoke = () => {
    removeUserPasskey(user.email);
    setPasskeyRecord(null);
    setStatusMessage('Passkey removed from this account.');
  };

  return (
    <div
      className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md modal-transition no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="passkey-modal-title"
    >
      <div className="glass-card rounded-xl max-w-md w-full border border-slate-300 shadow-2xl overflow-hidden">
        <div className="glass-dark-panel text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white/15 border border-white/25">
              <KeyRound className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h3 id="passkey-modal-title" className="text-base font-black">
                Personal Passkey Authentication
              </h3>
              <p className="text-xs text-slate-300 capitalize">
                {user.role === 'doctor' ? 'Verified Physician Account' : 'Verified Patient Account'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {errorMessage && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-300 text-rose-900 text-xs font-bold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {statusMessage && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{statusMessage}</span>
            </div>
          )}

          {passkeyRecord ? (
            <div className="glass-text-container rounded-lg p-4 border border-slate-300 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Active Passkey Registered</span>
                </span>
                <span className="text-[11px] font-mono text-slate-600">
                  ID: {passkeyRecord.credentialId}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-900 text-white flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-300 font-semibold">
                    Your Account Passkey
                  </p>
                  <p className="text-lg font-mono font-black tracking-widest text-emerald-300">
                    {passkeyRecord.passkeyCode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(passkeyRecord.passkeyCode);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="px-3 py-1.5 rounded-md bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-600 pt-1">
                <span className="flex items-center gap-1">
                  <Smartphone className="w-3.5 h-3.5 text-slate-500" />
                  <span>{passkeyRecord.deviceName}</span>
                </span>
                <span>Created: {new Date(passkeyRecord.createdAt).toLocaleDateString()}</span>
              </div>

              <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleRevoke}
                  className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Passkey</span>
                </button>
                <button
                  type="button"
                  onClick={handleCreateOrRotatePasskey}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Generate New Passkey</span>
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleCreateOrRotatePasskey}
              className="glass-text-container rounded-lg p-4 border border-slate-300 space-y-3.5"
            >
              <p className="text-xs text-slate-700 leading-relaxed">
                Set up a personal Passkey for <strong className="font-mono">{user.email}</strong> to sign in without typing your full password. Passkeys are available exclusively for Doctors and Patients.
              </p>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Custom Letters Passkey (Optional - leave blank to auto-generate)
                </label>
                <input
                  type="text"
                  maxLength={8}
                  value={customCode}
                  onChange={(e) =>
                    setCustomCode(e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase())
                  }
                  placeholder="e.g. MEDKEY (or leave blank)"
                  className="w-full px-3 py-2 rounded-lg text-xs font-mono font-bold uppercase tracking-widest"
                />
              </div>

              <button
                type="submit"
                disabled={isCreating}
                className="w-full py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <KeyRound className="w-4 h-4 text-emerald-400" />
                <span>{isCreating ? 'Registering Passkey...' : 'Activate Account Passkey'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
