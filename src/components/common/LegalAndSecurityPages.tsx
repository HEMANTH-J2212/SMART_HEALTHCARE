import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  FileText,
  Scale,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Globe,
  Building2,
  Stethoscope,
  HeartPulse,
  ArrowLeft,
  Award,
  Activity,
  Clock,
} from 'lucide-react';
import {
  CaptchaChallenge,
  generateCaptchaChallenge,
} from '../../utils/security';
import { useSiteConfig } from '../../services/siteConfigStore';

/* ============================================================================
   1. REAL VISUAL LETTERS-ONLY CAPTCHA WIDGET FOR PUBLIC FORMS
      (Strictly letters only - no numbers, no addition/math)
   ============================================================================ */
export const PublicFormCaptcha: React.FC<{
  verified: boolean;
  onVerifiedChange: (isVerified: boolean) => void;
  showError?: boolean;
}> = ({ verified, onVerifiedChange, showError = false }) => {
  const [challenge, setChallenge] = useState<CaptchaChallenge>(() =>
    generateCaptchaChallenge()
  );
  const [answer, setAnswer] = useState('');
  const [touched, setTouched] = useState(false);

  const handleRefresh = () => {
    const next = generateCaptchaChallenge();
    setChallenge(next);
    setAnswer('');
    setTouched(false);
    onVerifiedChange(false);
  };

  useEffect(() => {
    // Whenever showError transitions to true while unverified, mark touched so inline error appears
    if (showError && !verified) {
      setTouched(true);
    }
  }, [showError, verified]);

  const handleInput = (val: string) => {
    // Allow letters only
    const clean = val.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 6);
    setAnswer(clean);
    setTouched(true);
    const isMatch = clean === challenge.expectedAnswer.toUpperCase();
    onVerifiedChange(isMatch);
  };

  const hasMismatchError =
    (showError && !verified) ||
    (touched && answer.length === 6 && !verified);

  return (
    <div
      className={`glass-text-container rounded-lg p-3.5 border transition-colors space-y-2.5 ${
        hasMismatchError
          ? 'border-rose-500 bg-rose-50/40'
          : verified
          ? 'border-emerald-600/70'
          : 'border-slate-300'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
          <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0" />
          <span>Security Verification (Enter Letters Shown) *</span>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          title="Load new letters"
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 cursor-pointer"
        >
          <RefreshCw className="w-3 h-3" />
          <span>New Letters</span>
        </button>
      </div>

      <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
        {/* Visual Distorted Letters Box (SVG CAPTCHA Image) */}
        <div
          aria-label="CAPTCHA letters image"
          className="relative px-4 py-2 rounded-md bg-slate-900 border border-slate-700 select-none shrink-0 overflow-hidden flex items-center justify-center min-w-[150px]"
        >
          {/* Subtle Security Interference Lines */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none opacity-35"
            viewBox="0 0 160 44"
            fill="none"
          >
            <path d="M4 12 Q 45 36, 90 10 T 156 30" stroke="#38bdf8" strokeWidth="1.5" />
            <path d="M6 34 Q 60 6, 110 32 T 154 12" stroke="#34d399" strokeWidth="1.2" />
            <line x1="0" y1="22" x2="160" y2="22" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="3 3" />
          </svg>
          <div className="relative z-10 flex items-center gap-1.5 font-mono text-base font-black tracking-widest text-white">
            {challenge.letters.split('').map((char, idx) => (
              <span
                key={`${idx}-${char}`}
                className="inline-block"
                style={{
                  transform: `rotate(${idx % 2 === 0 ? -7 : 8}deg) translateY(${idx % 3 === 0 ? -1 : 1}px)`,
                }}
              >
                {char}
              </span>
            ))}
          </div>
        </div>

        <input
          type="text"
          value={answer}
          onChange={(e) => handleInput(e.target.value)}
          placeholder="Type 6 letters"
          maxLength={6}
          aria-label="Enter the 6 letters shown in the security box"
          className={`flex-1 min-w-[120px] px-3 py-2 rounded-md text-xs font-mono font-bold uppercase tracking-widest text-center ${
            hasMismatchError ? 'border-rose-500 ring-2 ring-rose-500/20' : ''
          }`}
        />

        {verified ? (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 shrink-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Verified</span>
          </span>
        ) : null}
      </div>

      {hasMismatchError && (
        <div
          role="alert"
          className="flex items-center gap-1.5 text-[11px] font-bold text-rose-700 pt-0.5"
        >
          <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
          <span>
            {answer.length === 0
              ? 'Please enter the 6 letters shown in the image before continuing.'
              : 'The CAPTCHA letters you entered are incorrect. Please check and try again.'}
          </span>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   2. DEDICATED ABOUT US PAGE (HEALTHCARE ORGANIZATION, GOVERNANCE & SECURITY)
   ============================================================================ */
export const AboutOrganizationPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  return (
    <div className="max-w-5xl mx-auto space-y-6 py-4">
      <div className="glass-card rounded-xl p-6 sm:p-8 border border-slate-300 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-800">
              <HeartPulse className="w-4 h-4 text-teal-700" />
              <span>About Our Healthcare Organization</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Smart Health Management & Accident Prevention Organization
            </h1>
            <p className="text-xs text-slate-600">
              Integrated Clinical Care, Verified Hospital Governance, Biometric Telemetry & Road Trauma Prevention
            </p>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Home</span>
          </button>
        </div>

        {/* Organization Mission & Clinical Operations */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-slate-700">
          <div className="glass-text-container rounded-lg p-5 space-y-2 border border-slate-200">
            <div className="w-9 h-9 rounded-lg bg-slate-900 text-white flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <h2 className="text-sm font-extrabold text-slate-900">
              Accredited Hospital Network
            </h2>
            <p>
              We partner exclusively with licensed multi-specialty hospitals and trauma centers registered under the Clinical Establishments Act. Every partner institution undergoes administrative credential verification prior to onboarding.
            </p>
          </div>

          <div className="glass-text-container rounded-lg p-5 space-y-2 border border-slate-200">
            <div className="w-9 h-9 rounded-lg bg-teal-800 text-white flex items-center justify-center">
              <Stethoscope className="w-5 h-5" />
            </div>
            <h2 className="text-sm font-extrabold text-slate-900">
              Board-Certified Physicians
            </h2>
            <p>
              Our clinical directory connects patients with verified general physicians, cardiologists, neurologists, and emergency medicine specialists for affordable primary consultations, longitudinal care, and digital prescriptions.
            </p>
          </div>

          <div className="glass-text-container rounded-lg p-5 space-y-2 border border-slate-200">
            <div className="w-9 h-9 rounded-lg bg-amber-700 text-white flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
            <h2 className="text-sm font-extrabold text-slate-900">
              24x7 Telemetry & Trauma Dispatch
            </h2>
            <p>
              By combining wearable vital sign monitors with vehicle driver-alertness sensors, our organization detects acute cardiac or road emergencies in real time and coordinates immediate ambulance dispatch with the nearest hospital ER.
            </p>
          </div>
        </div>

        {/* Organization Security, Compliance & Platform Reliability Standards */}
        <div className="glass-text-container rounded-lg p-6 border border-slate-200 space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-800">
              <ShieldCheck className="w-4 h-4 text-teal-700" />
              <span>Organizational Data Protection & Platform Engineering</span>
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
              Clinical Security, Privacy & Reliability Standards
            </h2>
            <p className="text-xs text-slate-600">
              As a healthcare organization, patient safety and medical record confidentiality are built into every layer of our infrastructure:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-700 leading-relaxed">
            <div className="space-y-1.5">
              <h3 className="font-extrabold text-slate-900 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-teal-700" />
                <span>Row-Level Medical Record Isolation</span>
              </h3>
              <p>
                Patient health records, prescriptions, and diagnostic reports are isolated through strict Row-Level Security (RLS) and role-based access controls so only the patient and their authorized treating physician can view clinical history.
              </p>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-extrabold text-slate-900 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-teal-700" />
                <span>Cryptographic Authentication & Passkeys</span>
              </h3>
              <p>
                Accounts are protected using PBKDF2-SHA512 credential hashing, Google Authentication, email OTP verification, and personal Passkeys for physicians and patients.
              </p>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-extrabold text-slate-900 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-teal-700" />
                <span>Encrypted Transport & Verified Uploads</span>
              </h3>
              <p>
                All communications enforce HTTPS with HSTS, strict CORS origin policies, input sanitization, rate limiting, and private clinical document storage restricted to verified PDF and medical image formats.
              </p>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-extrabold text-slate-900 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-teal-700" />
                <span>High-Availability Clinical Infrastructure</span>
              </h3>
              <p>
                Indexed in-memory lookups, automated database backups, and immutable administrative audit trails ensure continuous 24x7 availability for emergency trauma routing and outpatient care.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   3. DEDICATED PRIVACY POLICY PAGE (LIVE CMS-DRIVEN)
   ============================================================================ */
export const PrivacyPolicyPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const siteConfig = useSiteConfig();
  const policy = siteConfig.policies.privacy;

  return (
    <div className="max-w-5xl mx-auto space-y-6 py-4">
      <div className="glass-card rounded-xl p-6 sm:p-8 border border-slate-300 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-800">
              <Lock className="w-4 h-4 text-teal-700" />
              <span>{policy.sectionLabel}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {policy.title}
            </h1>
            <p className="text-xs text-slate-600">
              Effective Date: {policy.effectiveDate} | {policy.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Portal</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed text-slate-700">
          {policy.sections.map((section, idx) => (
            <div
              key={`${section.heading}-${idx}`}
              className="glass-text-container rounded-lg p-5 space-y-2 border border-slate-200"
            >
              <h2 className="text-sm font-extrabold text-slate-900">
                {section.heading}
              </h2>
              <p className="whitespace-pre-line">{section.body}</p>
            </div>
          ))}
        </div>

        <div className="pt-2 text-xs text-slate-600 border-t border-slate-200">
          Clinical Privacy Desk:{' '}
          <span className="font-mono font-semibold text-slate-800">
            {siteConfig.contact.careDeskEmail}
          </span>
          {' · '}
          {siteConfig.contact.officeAddress}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   4. DEDICATED TERMS AND CONDITIONS / CUSTOMER AGREEMENT PAGE (LIVE CMS-DRIVEN)
   ============================================================================ */
export const TermsAndConditionsPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const siteConfig = useSiteConfig();
  const policy = siteConfig.policies.terms;

  return (
    <div className="max-w-5xl mx-auto space-y-6 py-4">
      <div className="glass-card rounded-xl p-6 sm:p-8 border border-slate-300 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-800">
              <Scale className="w-4 h-4 text-teal-700" />
              <span>{policy.sectionLabel}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {policy.title}
            </h1>
            <p className="text-xs text-slate-600">
              Last Revised: {policy.effectiveDate} | {policy.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Portal</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed text-slate-700">
          {policy.sections.map((section, idx) => (
            <div
              key={`${section.heading}-${idx}`}
              className="glass-text-container rounded-lg p-5 space-y-2 border border-slate-200"
            >
              <h2 className="text-sm font-extrabold text-slate-900">
                {section.heading}
              </h2>
              <p className="whitespace-pre-line">{section.body}</p>
            </div>
          ))}
        </div>

        <div className="pt-2 text-xs text-slate-600 border-t border-slate-200">
          Compliance &amp; Care Support:{' '}
          <span className="font-mono font-semibold text-slate-800">
            {siteConfig.contact.careDeskEmail}
          </span>
          {' · '}
          Emergency Hotline:{' '}
          <span className="font-mono font-semibold text-rose-700">
            {siteConfig.contact.emergencyHotline}
          </span>
        </div>
      </div>
    </div>
  );
};
