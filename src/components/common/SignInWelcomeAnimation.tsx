import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Stethoscope,
  Building2,
  HeartPulse,
  Activity,
  CheckCircle2,
  Lock,
  Radio,
  Cpu,
  Bed,
  ArrowRight
} from 'lucide-react';
import { User } from '../../types';

interface SignInWelcomeAnimationProps {
  user: User;
  onComplete: () => void;
}

export const SignInWelcomeAnimation: React.FC<SignInWelcomeAnimationProps> = ({
  user,
  onComplete,
}) => {
  const [step, setStep] = useState<number>(0);

  useEffect(() => {
    const t1 = setTimeout(() => setStep(1), 350);
    const t2 = setTimeout(() => setStep(2), 1050);
    const t3 = setTimeout(() => setStep(3), 1850);
    const t4 = setTimeout(() => {
      onComplete();
    }, 2850);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onComplete]);

  const roleConfig = {
    admin: {
      badge: 'Master System Authority',
      title: `Welcome Back, ${user.name}`,
      subtitle: 'Initializing Executive Healthcare Command & Verification Matrix',
      accentFrom: 'from-purple-600/30',
      accentVia: 'via-indigo-600/25',
      accentTo: 'to-slate-900/90',
      ringColor: 'border-purple-400/50',
      glowColor: 'bg-purple-500/30',
      badgeBg: 'bg-purple-500/20 border-purple-400/40 text-purple-200',
      barColor: 'from-purple-400 via-indigo-400 to-cyan-400',
      steps: [
        'Authenticating Master Admin Security Key',
        'Synchronizing Accredited Hospital & Physician Nodes',
        'Launching Executive Glass Workspace'
      ],
      metrics: [
        { label: 'Clearance', value: 'Level 5 Root' },
        { label: 'Encryption', value: 'CIA Triad Active' },
        { label: 'Firestore Sync', value: 'Connected' }
      ]
    },
    doctor: {
      badge: user.doctorProfile?.specialization || 'Clinical Specialist Portal',
      title: `Welcome, ${user.name.startsWith('Dr.') ? user.name : `Dr. ${user.name}`}`,
      subtitle: `Connecting to ${user.doctorProfile?.hospitalName || 'Affiliated Medical Center'} Clinical Hub`,
      accentFrom: 'from-indigo-600/30',
      accentVia: 'via-blue-600/25',
      accentTo: 'to-slate-900/90',
      ringColor: 'border-indigo-400/50',
      glowColor: 'bg-indigo-500/30',
      badgeBg: 'bg-indigo-500/20 border-indigo-400/40 text-indigo-200',
      barColor: 'from-indigo-400 via-sky-400 to-teal-400',
      steps: [
        'Verifying Medical Council Registration & Credentials',
        'Loading Patient Biometric Telemetry & Appointments',
        'Opening Physician Clinical Command Center'
      ],
      metrics: [
        { label: 'License', value: user.doctorProfile?.medicalLicenseNumber || 'Verified' },
        { label: 'Telemetry', value: 'Live ECG & SpO2' },
        { label: 'E-Rx Engine', value: 'Ready' }
      ]
    },
    hospital: {
      badge: user.hospitalProfile?.hospitalType || 'Accredited Medical Facility',
      title: user.hospitalProfile?.hospitalName || user.name,
      subtitle: 'Initializing Hospital Operations, Bed Telemetry & Physician Roster',
      accentFrom: 'from-amber-500/30',
      accentVia: 'via-emerald-600/25',
      accentTo: 'to-slate-900/90',
      ringColor: 'border-amber-400/50',
      glowColor: 'bg-amber-500/25',
      badgeBg: 'bg-amber-500/20 border-amber-400/40 text-amber-200',
      barColor: 'from-amber-400 via-emerald-400 to-teal-400',
      steps: [
        'Validating Clinical Establishment & NABH Seal',
        'Syncing ICU & Ward Bed Allocation Grid',
        'Opening Facility Administration Console'
      ],
      metrics: [
        { label: 'Total Capacity', value: `${user.hospitalProfile?.totalBeds || 250} Beds` },
        { label: 'ICU Units', value: `${user.hospitalProfile?.icuBeds || 30} ICU` },
        { label: '24x7 Trauma', value: 'Online' }
      ]
    },
    patient: {
      badge: 'Personal Health & Vital Telemetry',
      title: `Welcome, ${user.name}`,
      subtitle: 'Synchronizing Continuous IoT Biometrics, Prescriptions & Virtual Care',
      accentFrom: 'from-teal-500/30',
      accentVia: 'via-cyan-600/25',
      accentTo: 'to-slate-900/90',
      ringColor: 'border-teal-400/50',
      glowColor: 'bg-teal-500/30',
      badgeBg: 'bg-teal-500/20 border-teal-400/40 text-teal-200',
      barColor: 'from-teal-400 via-emerald-400 to-cyan-400',
      steps: [
        'Unlocking Encrypted Citizen Health Record',
        'Calibrating IoT Vital Signs & Emergency SOS Link',
        'Preparing Personal Health Dashboard'
      ],
      metrics: [
        { label: 'Blood Group', value: user.patientProfile?.bloodGroup || 'O+' },
        { label: 'IoT Kit Link', value: 'Active' },
        { label: 'SOS Routing', value: 'Protected' }
      ]
    }
  }[user.role || 'patient'];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-2xl transition-opacity duration-300">
      {/* Main High-Contrast Frosted Glass Portal Card */}
      <div
        className={`modal-transition relative w-full max-w-lg rounded-3xl border border-white/25 bg-slate-900/95 p-8 text-white shadow-[0_25px_70px_rgba(0,0,0,0.65)] overflow-hidden`}
      >
        {/* Top Specular Glass Highlight */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />

        <div className="relative z-10 flex flex-col items-center text-center space-y-6">
          {/* Role-Specific Emblem */}
          <div className="relative flex items-center justify-center w-24 h-24">
            <div
              className={`absolute inset-0 rounded-full border ${roleConfig.ringColor} transition-transform duration-700`}
            />
            {/* Inner glowing glass core */}
            <div className="relative flex items-center justify-center w-20 h-20 rounded-2xl bg-white/15 backdrop-blur-xl border border-white/30 shadow-inner">
              {user.role === 'admin' && (
                <div className="relative flex items-center justify-center">
                  <ShieldCheck className="w-10 h-10 text-purple-300 drop-shadow" />
                  <Lock className="w-4 h-4 text-cyan-300 absolute -bottom-1 -right-1" />
                </div>
              )}

              {user.role === 'doctor' && (
                <div className="relative flex flex-col items-center justify-center">
                  <Stethoscope className="w-9 h-9 text-indigo-200 drop-shadow" />
                  {/* Animated ECG Wave SVG */}
                  <svg className="w-14 h-4 mt-1 text-cyan-300" viewBox="0 0 100 24" fill="none">
                    <path
                      d="M0 12 H25 L32 4 L40 20 L48 2 L56 22 L64 10 L70 12 H100"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="animate-pulse"
                    />
                  </svg>
                </div>
              )}

              {user.role === 'hospital' && (
                <div className="relative flex items-center justify-center">
                  <Building2 className="w-10 h-10 text-amber-200 drop-shadow" />
                  <Bed className="w-4 h-4 text-emerald-300 absolute -bottom-1 -right-1" />
                </div>
              )}

              {user.role === 'patient' && (
                <div className="relative flex items-center justify-center">
                  <HeartPulse className="w-10 h-10 text-teal-200 animate-bounce" />
                  <Activity className="w-4 h-4 text-cyan-300 absolute -bottom-1 -right-1" />
                </div>
              )}
            </div>
          </div>

          {/* Role Identity & Greeting */}
          <div className="space-y-2">
            <span className="text-[11px] font-semibold tracking-widest uppercase text-white/75">
              {roleConfig.badge}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {roleConfig.title}
            </h2>
            <p className="text-xs sm:text-sm text-white/75 max-w-md mx-auto leading-relaxed">
              {roleConfig.subtitle}
            </p>
          </div>

          {/* Choreographed Verification Steps */}
          <div className="w-full bg-black/25 backdrop-blur-md rounded-2xl p-4 border border-white/15 space-y-2.5 text-left">
            {roleConfig.steps.map((label, idx) => {
              const isDone = step > idx;
              const isCurrent = step === idx;
              return (
                <div
                  key={idx}
                  className={`flex items-center justify-between text-xs transition-opacity duration-300 ${
                    isDone || isCurrent ? 'opacity-100' : 'opacity-40'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : isCurrent ? (
                      <Radio className="w-4 h-4 text-cyan-300 animate-spin shrink-0" />
                    ) : (
                      <Cpu className="w-4 h-4 text-white/40 shrink-0" />
                    )}
                    <span className={isDone ? 'text-white font-semibold' : 'text-white/80'}>
                      {label}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-white/60 tabular-nums">
                    {isDone ? 'READY' : isCurrent ? 'SYNCING' : 'QUEUED'}
                  </span>
                </div>
              );
            })}

            {/* Smooth Progress Bar */}
            <div className="pt-2">
              <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r ${roleConfig.barColor} transition-all duration-500 ease-out rounded-full`}
                  style={{ width: `${Math.min(100, (step + 1) * 28)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Role Telemetry Strip */}
          <div className="w-full grid grid-cols-3 gap-2 pt-1">
            {roleConfig.metrics.map((m, i) => (
              <div
                key={i}
                className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl p-2.5 text-center"
              >
                <span className="block text-[10px] text-white/60">{m.label}</span>
                <span className="block text-xs font-bold text-white font-mono tabular-nums mt-0.5 truncate">
                  {m.value}
                </span>
              </div>
            ))}
          </div>

          {/* Immediate Skip / Enter Button */}
          <button
            type="button"
            onClick={onComplete}
            className="px-5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-xs font-bold text-white flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <span>Enter Workspace Now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
