import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  FileText,
  Lock,
  CheckCircle2,
  AlertTriangle,
  ArrowDown,
  ChevronRight,
  Building2,
  Stethoscope,
  HeartPulse,
} from 'lucide-react';

interface LegalTermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'agreement' | 'privacy' | 'both';
  agreedToCustomerAgreement?: boolean;
  agreedToPrivacyNotice?: boolean;
  onAcceptAgreement?: () => void;
  onAcceptPrivacy?: () => void;
  onAcceptBoth?: () => void;
}

export const LegalTermsModal: React.FC<LegalTermsModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'agreement',
  agreedToCustomerAgreement = false,
  agreedToPrivacyNotice = false,
  onAcceptAgreement,
  onAcceptPrivacy,
  onAcceptBoth,
}) => {
  const [activeDoc, setActiveDoc] = useState<'agreement' | 'privacy'>(
    initialTab === 'privacy' ? 'privacy' : 'agreement'
  );

  const [agreementScrollPct, setAgreementScrollPct] = useState<number>(
    agreedToCustomerAgreement ? 100 : 0
  );
  const [privacyScrollPct, setPrivacyScrollPct] = useState<number>(
    agreedToPrivacyNotice ? 100 : 0
  );

  const [hasScrolledAgreement, setHasScrolledAgreement] = useState<boolean>(
    agreedToCustomerAgreement
  );
  const [hasScrolledPrivacy, setHasScrolledPrivacy] = useState<boolean>(
    agreedToPrivacyNotice
  );

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      const target = initialTab === 'privacy' ? 'privacy' : 'agreement';
      setActiveDoc(target);
      setTimeout(() => {
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTop = 0;
        }
      }, 30);
    }
  }, [initialTab, isOpen]);

  useEffect(() => {
    if (agreedToCustomerAgreement) {
      setHasScrolledAgreement(true);
      setAgreementScrollPct(100);
    }
    if (agreedToPrivacyNotice) {
      setHasScrolledPrivacy(true);
      setPrivacyScrollPct(100);
    }
  }, [agreedToCustomerAgreement, agreedToPrivacyNotice]);

  const switchDocumentPage = (doc: 'agreement' | 'privacy') => {
    setActiveDoc(doc);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  };

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    const pct =
      maxScroll <= 10
        ? 100
        : Math.min(100, Math.max(0, Math.round((el.scrollTop / maxScroll) * 100)));

    if (activeDoc === 'agreement') {
      setAgreementScrollPct((prev) => Math.max(prev, pct));
      if (pct >= 92) {
        setHasScrolledAgreement(true);
      }
    } else {
      setPrivacyScrollPct((prev) => Math.max(prev, pct));
      if (pct >= 92) {
        setHasScrolledPrivacy(true);
      }
    }
  };

  const handleScrollStepDown = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollBy({ top: Math.max(320, el.clientHeight * 0.65), behavior: 'smooth' });
  };

  if (!isOpen) return null;

  const currentPct = activeDoc === 'agreement' ? agreementScrollPct : privacyScrollPct;
  const currentHasScrolled =
    activeDoc === 'agreement' ? hasScrolledAgreement : hasScrolledPrivacy;
  const currentIsAgreed =
    activeDoc === 'agreement' ? agreedToCustomerAgreement : agreedToPrivacyNotice;

  const handleConfirmCurrentDocument = () => {
    if (activeDoc === 'agreement') {
      if (!hasScrolledAgreement) return;
      if (onAcceptAgreement) onAcceptAgreement();
      if (!agreedToPrivacyNotice) {
        switchDocumentPage('privacy');
      } else {
        if (onAcceptBoth) onAcceptBoth();
        onClose();
      }
    } else {
      if (!hasScrolledPrivacy) return;
      if (onAcceptPrivacy) onAcceptPrivacy();
      if (!agreedToCustomerAgreement) {
        switchDocumentPage('agreement');
      } else {
        if (onAcceptBoth) onAcceptBoth();
        onClose();
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-80 bg-slate-100 flex flex-col modal-transition"
      role="dialog"
      aria-modal="true"
      aria-label={
        activeDoc === 'agreement'
          ? 'Healthcare Customer Agreement Full Page'
          : 'Patient and Provider Privacy Notice Full Page'
      }
    >
      {/* Top Full-Page Navigation & Scroll Progress Header */}
      <header className="glass-dark-panel text-white px-4 sm:px-8 py-3.5 border-b border-slate-700 shrink-0">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer border border-white/20"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Sign Up</span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-300" />
                <span className="text-xs sm:text-sm font-black tracking-tight">
                  {activeDoc === 'agreement'
                    ? 'Document Page 1 of 2: Healthcare Customer Agreement'
                    : 'Document Page 2 of 2: Patient & Provider Privacy Notice'}
                </span>
              </div>
              <p className="text-[11px] text-teal-200 font-medium">
                Scroll through the entire document page from top to bottom to unlock agreement confirmation
              </p>
            </div>
          </div>

          {/* Separate Page Switcher Tabs */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => switchDocumentPage('agreement')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 cursor-pointer border transition-all ${
                activeDoc === 'agreement'
                  ? 'bg-teal-600 text-white border-teal-400 shadow-xs'
                  : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>1. Customer Agreement</span>
              {agreedToCustomerAgreement && (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
              )}
            </button>

            <button
              type="button"
              onClick={() => switchDocumentPage('privacy')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 cursor-pointer border transition-all ${
                activeDoc === 'privacy'
                  ? 'bg-teal-600 text-white border-teal-400 shadow-xs'
                  : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>2. Privacy Notice</span>
              {agreedToPrivacyNotice && (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
              )}
            </button>
          </div>
        </div>

        {/* Live Document Scroll Progress Bar */}
        <div className="max-w-5xl mx-auto mt-3 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-slate-300">
              {currentHasScrolled
                ? '✓ Full Document Page Scrolled — Agreement Unlocked Below'
                : 'Scroll down through all sections of this page to unlock agreement'}
            </span>
            <span className="font-bold text-teal-300">{currentPct}% Scrolled</span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
            <div
              className={`h-full transition-all duration-150 ${
                currentHasScrolled ? 'bg-emerald-400' : 'bg-teal-400'
              }`}
              style={{ width: `${currentPct}%` }}
            />
          </div>
        </div>
      </header>

      {/* Main Separate Full-Page Scrollable Document Viewport */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 sm:px-8 py-6"
      >
        <div className="max-w-4xl mx-auto bg-white rounded-xl border border-slate-300 shadow-lg p-6 sm:p-10 space-y-6 text-slate-800">
          {activeDoc === 'agreement' ? (
            <>
              <div className="p-5 bg-teal-50 border border-teal-200 rounded-xl flex items-start gap-3.5">
                <HeartPulse className="w-6 h-6 text-teal-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-[11px] font-mono font-bold uppercase text-teal-800">
                    Official Clinical Platform Contract • Document Page 1 of 2
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-teal-950">
                    Master Healthcare Customer &amp; Telemedicine Platform Agreement
                  </h2>
                  <p className="text-xs text-teal-900">
                    Governing National Medical Commission (NMC) Telemedicine Practice Guidelines, Clinical Establishments Act, Wearable IoT Vital Telemetry, and 24x7 Trauma Dispatch
                  </p>
                </div>
              </div>

              <div className="space-y-6 text-xs sm:text-sm leading-relaxed text-slate-700">
                <section className="space-y-2 border-b border-slate-200 pb-5">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Article 1 — Scope of the Clinical Healthcare &amp; Accident Prevention Ecosystem
                  </h3>
                  <p>
                    1.1. The Smart Health Management &amp; Accident Prevention System (&ldquo;Organization&rdquo;, &ldquo;Platform&rdquo;, operating at <strong>shm-systems.org</strong>) provides an integrated clinical care network connecting Patients, Licensed Medical Practitioners (&ldquo;Doctors&rdquo;), and Accredited Medical Institutions (&ldquo;Hospitals&rdquo;).
                  </p>
                  <p>
                    1.2. Platform capabilities encompass continuous wearable biometric monitoring (Heart Rate, SpO2 Oxygen Saturation, Systolic/Diastolic Blood Pressure, Core Body Temperature, and ECG status), vehicle driver-fatigue and collision telemetry, outpatient (OPD) and video consultations, electronic prescription generation, diagnostic laboratory ordering, and automated emergency trauma routing.
                  </p>
                  <p>
                    1.3. By registering an account on this Platform, you acknowledge that you have read, scrolled through, and agreed to every provision of this Healthcare Customer Agreement alongside the companion Patient &amp; Provider Privacy Notice.
                  </p>
                </section>

                <section className="space-y-2 border-b border-slate-200 pb-5">
                  <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-teal-700" />
                    <span>Article 2 — Medical Practitioner Licensing &amp; Telemedicine Standards</span>
                  </h3>
                  <p>
                    2.1. Every Doctor registering on the Platform warrants and represents that they hold active, unencumbered registration with the National Medical Commission (NMC) or a recognized State Medical Council (SMC) and hold verified medical degrees (MBBS, MD, MS, DM, MCh, DNB).
                  </p>
                  <p>
                    2.2. All teleconsultations and digital prescriptions issued through the Platform strictly adhere to the NMC Telemedicine Practice Guidelines (Appendix 5 of the Indian Medical Council Professional Conduct Regulations). Physicians are required to verify patient identity, review longitudinal vital telemetry and allergies prior to prescribing, and clearly document clinical diagnosis and follow-up instructions.
                  </p>
                  <p>
                    2.3. Restricted Schedule X narcotics and controlled substances prohibited under telemedicine guidelines may never be prescribed via remote consultation.
                  </p>
                </section>

                <section className="space-y-2 border-b border-slate-200 pb-5">
                  <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-teal-700" />
                    <span>Article 3 — Accredited Hospital Obligations &amp; Live Bed Directory</span>
                  </h3>
                  <p>
                    3.1. Participating Hospitals warrant that they maintain valid registration under the Clinical Establishments (Registration and Regulation) Act, active NABH/JCI quality accreditations where declared, valid Fire Safety NOC, and State Pollution Control Board (PCB) bio-medical waste authorization.
                  </p>
                  <p>
                    3.2. Hospitals agree to maintain accurate, real-time counts of available General Ward, Intensive Care Unit (ICU), Ventilator, and Oxygen-supported beds within the Hospital Command Center so emergency dispatchers and patients can rely on live bed availability during medical emergencies.
                  </p>
                  <p>
                    3.3. Hospital Administrators are responsible for verifying the credentials of doctors affiliating with their institution before granting clinical portal approval.
                  </p>
                </section>

                <section className="space-y-2 border-b border-slate-200 pb-5">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Article 4 — Emergency SOS Trauma Dispatch &amp; Life-Safety Protocol
                  </h3>
                  <div className="p-4 bg-amber-50 border border-amber-300 rounded-xl text-amber-950 space-y-2">
                    <div className="font-extrabold flex items-center gap-2 text-amber-900">
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                      <span>Mandatory Emergency Services Protocol</span>
                    </div>
                    <p className="text-xs leading-relaxed">
                      4.1. When a patient triggers the Voice SOS button, one-click emergency alert, or automated IoT/Driver collision threshold alert, the Platform immediately transmits live GPS coordinates and physiological readings to the nearest verified trauma hospital and designated family emergency contacts.
                    </p>
                    <p className="text-xs leading-relaxed">
                      4.2. In any acute life-threatening trauma, cardiac arrest, stroke, or severe road accident, patients and bystanders must also immediately contact national emergency ambulance services (<strong>108 / 112 / 1-800-555-9111</strong>) or proceed to the nearest physical emergency casualty department.
                    </p>
                  </div>
                </section>

                <section className="space-y-2 border-b border-slate-200 pb-5">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Article 5 — Wearable IoT Health Kits &amp; Driver Safety Telemetry
                  </h3>
                  <p>
                    5.1. Wearable IoT Health Kits and Driver VitalGuard Safety Pods stream continuous telemetry to assist in early anomaly detection, preventive morning health checks, and driver drowsiness prevention.
                  </p>
                  <p>
                    5.2. Users agree to keep sensor electrodes clean, maintain battery charge, and promptly respond to automated physician or driver fatigue warnings.
                  </p>
                </section>

                <section className="space-y-2 border-b border-slate-200 pb-5">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Article 6 — Transparent OPD Economics, Insurance TPAs &amp; Refund Policy
                  </h3>
                  <p>
                    6.1. First-visit OPD consultation fees, follow-up windows, emergency consultation fees, and diagnostic test prices are displayed transparently prior to booking with zero hidden surcharges.
                  </p>
                  <p>
                    6.2. Where an appointment is cancelled by the Doctor or Hospital prior to consultation commencement, the patient receives a 100% refund or priority rescheduling credit within 3 to 5 business days.
                  </p>
                </section>

                <section className="space-y-2 border-b border-slate-200 pb-5">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Article 7 — Patient Disclosure &amp; Identity Verification
                  </h3>
                  <p>
                    7.1. Patients agree to provide accurate legal identity details (including Aadhaar / ABHA verification), truthful medical histories, active medication lists, known drug/food allergies, and up-to-date family emergency contacts.
                  </p>
                  <p>
                    7.2. Each account is protected by visual human verification, 6-digit email security verification codes, and optional cryptographic Passkey sign-in for Patients and Doctors.
                  </p>
                </section>

                <section className="space-y-2 pb-2">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Article 8 — Governing Law, Dispute Resolution &amp; Statutory Compliance
                  </h3>
                  <p>
                    8.1. This Agreement is governed by the laws of India, including the Information Technology Act, 2000, the Clinical Establishments Act, the Digital Personal Data Protection framework, and National Medical Commission regulations.
                  </p>
                  <p>
                    8.2. By scrolling to the end of this page and clicking the agreement confirmation button below, you execute your binding electronic consent to this Healthcare Customer Agreement.
                  </p>
                </section>
              </div>
            </>
          ) : (
            <>
              <div className="p-5 bg-sky-50 border border-sky-200 rounded-xl flex items-start gap-3.5">
                <Lock className="w-6 h-6 text-sky-800 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-[11px] font-mono font-bold uppercase text-sky-900">
                    Statutory Clinical Data Protection • Document Page 2 of 2
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-sky-950">
                    Patient &amp; Healthcare Provider Privacy Notice
                  </h2>
                  <p className="text-xs text-sky-900">
                    Healthcare Data Governance: DISHA Framework • Ayushman Bharat Digital Mission (ABDM) • ISO/IEC 27001 Clinical Security
                  </p>
                </div>
              </div>

              <div className="space-y-6 text-xs sm:text-sm leading-relaxed text-slate-700">
                <section className="space-y-2 border-b border-slate-200 pb-5">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Section 1 — Categories of Protected Health Information (PHI) Collected
                  </h3>
                  <p>
                    1.1. To deliver life-safety telemetry, OPD consultations, and hospital care, we collect only the minimum necessary clinical and identity information:
                  </p>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>
                      <strong>Patient Identity &amp; Demographics:</strong> Full legal name, date of birth, gender, blood group, verified email address, phone number, residential coordinates, and Aadhaar / ABHA identity verification metadata.
                    </li>
                    <li>
                      <strong>Biometric &amp; Clinical Telemetry:</strong> Continuous and episodic Heart Rate (BPM), SpO2 Oxygen Saturation (%), Systolic/Diastolic Blood Pressure (mmHg), Core Body Temperature, ECG rhythm data, driver drowsiness/fatigue telemetry, chronic conditions, known allergies, digital prescriptions, and lab reports.
                    </li>
                    <li>
                      <strong>Physician &amp; Hospital Credentials:</strong> NMC/State Medical Council Registration certificates, medical degrees, HPR IDs, hospital establishment licenses, NABH certificates, Fire Safety NOCs, and Pollution Control Board certificates.
                    </li>
                    <li>
                      <strong>Emergency Geolocation Data:</strong> Live GPS coordinates captured strictly with user authorization during hospital map pinning or active emergency SOS dispatch.
                    </li>
                  </ul>
                </section>

                <section className="space-y-2 border-b border-slate-200 pb-5">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Section 2 — Purpose &amp; Clinical Use of Protected Health Data
                  </h3>
                  <p>
                    2.1. Your Protected Health Information is processed exclusively for direct clinical care, physician teleconsultations, automated vital threshold anomaly alerting, electronic prescription fulfillment, diagnostic test processing, and 24x7 emergency ambulance/hospital dispatch.
                  </p>
                  <p>
                    2.2. Row-level access scoping ensures that a patient&rsquo;s health records are visible only to the patient, their explicitly booked or assigned treating doctors, and their designated hospital care team.
                  </p>
                </section>

                <section className="space-y-2 border-b border-slate-200 pb-5">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Section 3 — Strict Prohibition on Commercial Sale or Advertising Use
                  </h3>
                  <p>
                    3.1. Smart Health Management &amp; Accident Prevention System <strong>strictly never sells, rents, trades, or licenses</strong> patient medical records, biometric streams, prescriptions, or personal contact details to third-party advertisers, insurance brokers, or commercial marketing agencies under any circumstances.
                  </p>
                </section>

                <section className="space-y-2 border-b border-slate-200 pb-5">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Section 4 — Cryptographic Security, Passkeys &amp; Storage Isolation
                  </h3>
                  <p>
                    4.1. All clinical records, telemetry streams, and uploaded identity/licensing documents are protected using AES-256 encryption at rest and TLS 1.3 encryption in transit.
                  </p>
                  <p>
                    4.2. Uploaded verification files are validated against strict MIME type and size limits and stored in private access-controlled buckets.
                  </p>
                  <p>
                    4.3. Patients and Doctors may register a personal cryptographic Passkey for phishing-resistant authentication, while every new registration is protected by visual letters verification and a 6-digit email security verification code.
                  </p>
                </section>

                <section className="space-y-2 border-b border-slate-200 pb-5">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Section 5 — Ayushman Bharat Digital Mission (ABDM) &amp; Health ID Consent
                  </h3>
                  <p>
                    5.1. Where a patient or practitioner links an Ayushman Bharat Health Account (ABHA) or Healthcare Professionals Registry (HPR) ID, longitudinal health records are shared strictly on the basis of revocable electronic patient consent for the active episode of care.
                  </p>
                </section>

                <section className="space-y-2 border-b border-slate-200 pb-5">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Section 6 — Patient Data Portability, Inspection &amp; Erasure Rights
                  </h3>
                  <p>
                    6.1. Every user retains the unconditional right to inspect their complete electronic health record, export prescriptions and telemetry logs in standard PDF/JSON format, update emergency contact directives, or request permanent account deletion subject to statutory medical record retention laws.
                  </p>
                </section>

                <section className="space-y-2 pb-2">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Section 7 — Data Protection Officer &amp; Clinical Privacy Desk
                  </h3>
                  <p>
                    7.1. For any privacy inquiries, consent revocation requests, or security assistance, contact our Clinical Data Protection Officer at <strong>aivirtualcare@gmail.com</strong> or our 24x7 desk at <strong>1-800-555-9111</strong>.
                  </p>
                  <p>
                    7.2. By scrolling to the end of this page and clicking the agreement confirmation button below, you confirm that you have read and agreed to this Patient &amp; Provider Privacy Notice.
                  </p>
                </section>
              </div>
            </>
          )}

          {/* End-of-Page Verification Box */}
          <div
            className={`p-5 rounded-xl border-2 transition-all ${
              currentHasScrolled
                ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                : 'bg-amber-50 border-amber-300 text-amber-950'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="font-black text-sm flex items-center gap-2">
                  {currentHasScrolled ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                      <span>
                        You have scrolled to the end of the{' '}
                        {activeDoc === 'agreement'
                          ? 'Healthcare Customer Agreement'
                          : 'Patient & Provider Privacy Notice'}
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
                      <span>
                        Please continue scrolling to the bottom of this page ({currentPct}%)
                      </span>
                    </>
                  )}
                </div>
                <p className="text-xs">
                  {currentHasScrolled
                    ? 'Click the confirmation button to record your agreement to this document.'
                    : 'You must scroll through the entire document page before you can agree.'}
                </p>
              </div>

              <button
                type="button"
                disabled={!currentHasScrolled}
                onClick={handleConfirmCurrentDocument}
                className={`px-5 py-3 rounded-lg text-xs font-extrabold flex items-center justify-center gap-2 transition-all shrink-0 ${
                  currentHasScrolled
                    ? 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-md cursor-pointer'
                    : 'bg-slate-300 text-slate-600 cursor-not-allowed'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {currentIsAgreed
                    ? activeDoc === 'agreement'
                      ? 'Customer Agreement Agreed ✓ (Continue)'
                      : 'Privacy Notice Agreed ✓ (Continue)'
                    : activeDoc === 'agreement'
                    ? 'I Have Scrolled & Agree to Customer Agreement'
                    : 'I Have Scrolled & Agree to Privacy Notice'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Sticky Full-Page Action Bar */}
      <footer className="bg-white border-t border-slate-300 px-4 sm:px-8 py-3.5 shrink-0 shadow-lg">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`px-2.5 py-1 rounded-md font-bold border flex items-center gap-1.5 ${
                agreedToCustomerAgreement
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                  : 'bg-amber-50 text-amber-900 border-amber-300'
              }`}
            >
              {agreedToCustomerAgreement ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              ) : (
                <FileText className="w-3.5 h-3.5 text-amber-700" />
              )}
              <span>
                1. Customer Agreement: {agreedToCustomerAgreement ? 'Agreed ✓' : 'Scroll & Agree Required'}
              </span>
            </span>

            <span
              className={`px-2.5 py-1 rounded-md font-bold border flex items-center gap-1.5 ${
                agreedToPrivacyNotice
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                  : 'bg-amber-50 text-amber-900 border-amber-300'
              }`}
            >
              {agreedToPrivacyNotice ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-amber-700" />
              )}
              <span>
                2. Privacy Notice: {agreedToPrivacyNotice ? 'Agreed ✓' : 'Scroll & Agree Required'}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            {!currentHasScrolled && (
              <button
                type="button"
                onClick={handleScrollStepDown}
                className="px-3.5 py-2 rounded-lg text-xs font-extrabold bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-300 flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5 text-teal-700 animate-bounce" />
                <span>Scroll Down ({currentPct}%)</span>
              </button>
            )}

            <button
              type="button"
              disabled={!currentHasScrolled}
              onClick={handleConfirmCurrentDocument}
              className={`px-5 py-2.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                currentHasScrolled
                  ? 'bg-teal-800 hover:bg-teal-900 text-white shadow-xs cursor-pointer'
                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {!currentHasScrolled
                  ? `Scroll to Bottom to Agree (${currentPct}%)`
                  : activeDoc === 'agreement'
                  ? agreedToPrivacyNotice
                    ? 'Agree & Return to Sign Up'
                    : 'Agree & Open Privacy Notice Page →'
                  : agreedToCustomerAgreement
                  ? 'Agree & Return to Sign Up'
                  : 'Agree & Open Customer Agreement Page →'}
              </span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
