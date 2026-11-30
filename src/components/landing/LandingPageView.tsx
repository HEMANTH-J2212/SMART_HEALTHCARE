import React from 'react';
import {
  HeartPulse,
  ShieldCheck,
  Building2,
  Stethoscope,
  Activity,
  Car,
  ArrowRight,
  LogIn,
  UserPlus,
  PhoneCall,
  Info,
} from 'lucide-react';

interface LandingPageViewProps {
  onOpenSignIn: () => void;
  onOpenRegister: () => void;
  onNavigate?: (view: string) => void;
}

export const LandingPageView: React.FC<LandingPageViewProps> = ({
  onOpenSignIn,
  onOpenRegister,
  onNavigate,
}) => {
  return (
    <div className="space-y-10 w-full py-2">
      {/* Institutional Healthcare Hero Section */}
      <section className="relative overflow-hidden rounded-2xl glass-dark-panel text-white p-6 sm:p-10 lg:p-12 shadow-xl border border-slate-700">
        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-white/10 border border-white/20 text-emerald-300 text-xs font-bold tracking-wide">
            <HeartPulse className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>SMART HEALTHCARE &amp; EMERGENCY TRAUMA ORGANIZATION</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-black tracking-tight leading-[1.15] text-white text-balance">
            Connected Patient Care, Specialist Consultations &amp; Continuous Vital Monitoring
          </h1>

          <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
            Our healthcare organization connects patients directly with board-certified physicians and accredited multi-specialty hospitals. Schedule outpatient and video consultations, monitor home vital signs in real time, and access immediate 24x7 emergency trauma dispatch.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenSignIn}
              className="px-5 py-3 bg-emerald-700 hover:bg-emerald-600 text-white text-xs sm:text-sm font-bold rounded-lg shadow-md transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In to Patient / Doctor Portal</span>
            </button>

            <button
              type="button"
              onClick={onOpenRegister}
              className="px-5 py-3 bg-white hover:bg-slate-100 text-slate-900 text-xs sm:text-sm font-bold rounded-lg transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-4 h-4 text-emerald-700" />
              <span>New Patient &amp; Provider Registration</span>
            </button>

            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="px-4 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-xs sm:text-sm font-bold rounded-lg transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Info className="w-4 h-4 text-emerald-300" />
                <span>About Our Organization</span>
              </button>
            )}
          </div>

          {/* Clinical Services Summary Bar */}
          <div className="pt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-slate-700/80 text-xs text-slate-200 font-semibold">
            <div className="flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>NMC-Registered Specialist Physicians</span>
            </div>
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Accredited Multi-Specialty Hospitals</span>
            </div>
            <div className="flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-rose-300 shrink-0" />
              <span>24x7 Emergency Trauma Dispatch</span>
            </div>
          </div>
        </div>
      </section>

      {/* Clinical Care Portals */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            Clinical Services &amp; Care Portals
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Select your care portal below to manage appointments, prescriptions, vital telemetry, or hospital operations.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Patient Care */}
          <div className="bg-white rounded-xl p-6 flex flex-col justify-between gap-5 border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-700 text-white flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Patient Care &amp; Vitals</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Track daily blood pressure, heart rate, and oxygen saturation, book outpatient or video consultations, and view digital prescriptions.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">Patient Portal</span>
              <button
                type="button"
                onClick={onOpenSignIn}
                className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>Sign In</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Physician Portal */}
          <div className="bg-white rounded-xl p-6 flex flex-col justify-between gap-5 border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-slate-900 text-white flex items-center justify-center">
                <Stethoscope className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Physician Clinical Desk</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Manage outpatient schedules, review longitudinal patient vital charts, order diagnostic lab tests, and issue signed e-prescriptions.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">Doctor Portal</span>
              <button
                type="button"
                onClick={onOpenSignIn}
                className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>Sign In</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Partner Hospitals */}
          <div className="bg-white rounded-xl p-6 flex flex-col justify-between gap-5 border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-amber-700 text-white flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Hospital Administration</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Coordinate ICU and general bed availability, onboard department physicians, and manage emergency ambulance trauma intake.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">Hospital Desk</span>
              <button
                type="button"
                onClick={onOpenSignIn}
                className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>Sign In</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Road & Driver Safety */}
          <div className="bg-white rounded-xl p-6 flex flex-col justify-between gap-5 border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-sky-800 text-white flex items-center justify-center">
                <Car className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Driver Safety &amp; Trauma Care</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Prevent road accidents with real-time driver fatigue alerts, cardiac steering monitoring, and automated emergency room routing.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">Safety Telemetry</span>
              <button
                type="button"
                onClick={onOpenSignIn}
                className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>Sign In</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* How Patient & Provider Care Works */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Coordinated Healthcare Workflow
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Streamlined onboarding and continuous medical care across homes, clinics, and hospitals.
            </p>
          </div>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300 text-xs font-bold cursor-pointer transition-colors"
            >
              Read More About Us
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-slate-50/90 p-5 rounded-xl border border-slate-200 space-y-2">
            <span className="text-xs font-mono font-bold text-emerald-800">01. VERIFIED REGISTRATION</span>
            <h3 className="font-bold text-sm text-slate-900">Patient, Physician &amp; Hospital Onboarding</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Patients register their health profile and emergency contacts; physicians and hospitals complete license verification to join the clinical network.
            </p>
          </div>

          <div className="bg-slate-50/90 p-5 rounded-xl border border-slate-200 space-y-2">
            <span className="text-xs font-mono font-bold text-slate-800">02. CONTINUOUS CARE</span>
            <h3 className="font-bold text-sm text-slate-900">Outpatient Consultations &amp; Home Vitals</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Consult primary care doctors or specialists online or in clinic, while home biometric kits log blood pressure, pulse, and oxygen saturation.
            </p>
          </div>

          <div className="bg-slate-50/90 p-5 rounded-xl border border-slate-200 space-y-2">
            <span className="text-xs font-mono font-bold text-amber-800">03. EMERGENCY RESPONSE</span>
            <h3 className="font-bold text-sm text-slate-900">Automated Trauma &amp; Ambulance Routing</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              In a medical or road emergency, one-click or voice SOS dispatches your location and vital history directly to the nearest accredited hospital ER.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
