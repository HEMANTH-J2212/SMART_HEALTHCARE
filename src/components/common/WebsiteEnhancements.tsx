import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Sun,
  Moon,
  ArrowUp,
  Copy,
  Check,
  Cookie,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  X,
  Send,
  CheckCircle2,
  AlertCircle,
  Printer,
  Clock,
  Tag,
  ShieldAlert,
  PhoneCall,
  Mail,
  Loader2,
  Eye,
  EyeOff,
  FileText,
  Scale,
  ShieldCheck,
  Globe,
  Plus,
  Edit3,
  Trash2,
  RotateCcw,
  Save,
  LayoutGrid,
  List,
} from 'lucide-react';
import { PublicFormCaptcha } from './LegalAndSecurityPages';
import { sanitizeStringInput } from '../../utils/security';
import { api } from '../../services/api';

/* ============================================================================
   1. DARK MODE HOOK & TOGGLE BUTTON
   ============================================================================ */
export function useDarkMode() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('smarthealth_dark_mode') === 'true';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark-mode');
    } else {
      root.classList.remove('dark-mode');
    }
    localStorage.setItem('smarthealth_dark_mode', String(isDark));
  }, [isDark]);

  const toggleDarkMode = () => setIsDark((prev) => !prev);

  return { isDark, toggleDarkMode };
}

export const DarkModeToggle: React.FC<{
  isDark: boolean;
  onToggle: () => void;
  className?: string;
}> = ({ isDark, onToggle, className = '' }) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={`h-9 w-9 xl:w-auto xl:px-3 rounded-lg border transition-colors cursor-pointer flex items-center justify-center gap-1.5 text-xs font-bold shrink-0 ${
        isDark
          ? 'bg-slate-800 text-amber-300 border-slate-600 hover:bg-slate-700'
          : 'bg-slate-100 text-slate-900 border-slate-300 hover:bg-slate-200'
      } ${className}`}
    >
      {isDark ? (
        <>
          <Sun className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="hidden xl:inline">Light</span>
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 text-slate-900 shrink-0" />
          <span className="hidden xl:inline">Dark</span>
        </>
      )}
    </button>
  );
};

/* ============================================================================
   2. SKIP TO CONTENT LINK (ACCESSIBILITY)
   ============================================================================ */
export const SkipToContentLink: React.FC = () => {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:px-4 focus:py-2.5 focus:bg-teal-700 focus:text-white focus:font-extrabold focus:text-xs focus:rounded-lg focus:shadow-2xl focus:outline-none focus:ring-4 focus:ring-teal-400/50 transition-all"
    >
      Skip to main content
    </a>
  );
};

/* ============================================================================
   3. SCROLL PROGRESS BAR
   ============================================================================ */
export const ScrollProgressBar: React.FC = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateScrollProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (docHeight <= 0) {
        setProgress(0);
      } else {
        const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
        setProgress(pct);
      }
    };

    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('resize', updateScrollProgress, { passive: true });
    updateScrollProgress();

    return () => {
      window.removeEventListener('scroll', updateScrollProgress);
      window.removeEventListener('resize', updateScrollProgress);
    };
  }, []);

  return (
    <div
      className="fixed top-0 left-0 right-0 h-1 z-50 bg-slate-200/40 pointer-events-none no-print"
      role="progressbar"
      aria-valuenow={Math.round(progress)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Page scroll progress"
    >
      <div
        className="h-full bg-teal-600 transition-[width] duration-100 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
};

/* ============================================================================
   4. REUSABLE COPY BUTTON
   ============================================================================ */
export const CopyButton: React.FC<{
  text: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
}> = ({ text, label = 'Copy', copiedLabel = 'Copied', className = '' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={`Copy ${text}`}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer border ${
        copied
          ? 'bg-emerald-700 text-white border-emerald-700 shadow-2xs'
          : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300'
      } ${className}`}
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-white shrink-0" />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5 text-teal-700 shrink-0" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};

/* ============================================================================
   5. UTM TRACKING HOOK & ATTRIBUTION BADGE
   ============================================================================ */
export interface UtmParams {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_term?: string;
  utm_content?: string;
  capturedAt: string;
}

export function useUtmTracking() {
  const [utmData, setUtmData] = useState<UtmParams>(() => {
    if (typeof window === 'undefined') {
      return {
        utm_source: 'direct',
        utm_medium: 'web_portal',
        utm_campaign: 'smarthealth_2026',
        capturedAt: new Date().toISOString(),
      };
    }

    const params = new URLSearchParams(window.location.search);
    const hasUrlUtm =
      params.has('utm_source') ||
      params.has('utm_medium') ||
      params.has('utm_campaign') ||
      params.has('utm_term') ||
      params.has('utm_content');

    if (hasUrlUtm) {
      const fresh: UtmParams = {
        utm_source: params.get('utm_source') || 'direct',
        utm_medium: params.get('utm_medium') || 'referral',
        utm_campaign: params.get('utm_campaign') || 'clinical_onboarding',
        utm_term: params.get('utm_term') || undefined,
        utm_content: params.get('utm_content') || undefined,
        capturedAt: new Date().toISOString(),
      };
      localStorage.setItem('smarthealth_utm_tracking', JSON.stringify(fresh));
      return fresh;
    }

    const stored = localStorage.getItem('smarthealth_utm_tracking');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        // Fallback below
      }
    }

    const initial: UtmParams = {
      utm_source: document.referrer
        ? new URL(document.referrer).hostname
        : 'direct_organic',
      utm_medium: 'clinical_web_app',
      utm_campaign: 'smart_health_ecosystem',
      capturedAt: new Date().toISOString(),
    };
    localStorage.setItem('smarthealth_utm_tracking', JSON.stringify(initial));
    return initial;
  });

  const simulateCampaignUtm = (source: string, medium: string, campaign: string) => {
    const updated: UtmParams = {
      utm_source: source,
      utm_medium: medium,
      utm_campaign: campaign,
      capturedAt: new Date().toISOString(),
    };
    localStorage.setItem('smarthealth_utm_tracking', JSON.stringify(updated));
    setUtmData(updated);
  };

  return { utmData, simulateCampaignUtm };
}

/* ============================================================================
   6. CONFIRMATION MODAL (FOR SIGN OUT & SENSITIVE ACTIONS)
   ============================================================================ */
export const ConfirmationModal: React.FC<{
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'info';
  onConfirm: () => void;
  onCancel: () => void;
}> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm Action',
  cancelLabel = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-80 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md modal-transition no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="glass-card rounded-xl max-w-md w-full p-6 border border-slate-300 shadow-2xl space-y-4">
        <div className="glass-text-container rounded-lg p-4 space-y-3">
          <div className="flex items-start gap-3">
            <div
              className={`p-2.5 rounded-lg shrink-0 ${
                variant === 'danger'
                  ? 'bg-rose-100 text-rose-700'
                  : variant === 'warning'
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-teal-100 text-teal-700'
              }`}
            >
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3
                id="confirm-modal-title"
                className="text-base font-extrabold text-slate-900"
              >
                {title}
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed font-medium">
                {message}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 transition-all cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg text-xs font-bold text-white shadow-2xs transition-all cursor-pointer ${
              variant === 'danger'
                ? 'bg-rose-700 hover:bg-rose-800'
                : variant === 'warning'
                ? 'bg-amber-700 hover:bg-amber-800'
                : 'bg-teal-700 hover:bg-teal-800'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   7. GLOBAL SITE SEARCH MODAL (CMD/CTRL + K OR HEADER SEARCH)
   ============================================================================ */
interface SearchItem {
  id: string;
  title: string;
  category: 'Navigation' | 'Clinical Services' | 'IoT Hardware' | 'Security & Legal' | 'Emergency';
  description: string;
  actionView?: string;
  actionCallback?: () => void;
  keywords: string;
}

export const SiteSearchModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenContact: () => void;
  isStrictAdmin: boolean;
}> = ({ isOpen, onClose, onNavigate, onOpenAuth, onOpenContact, isStrictAdmin }) => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!query.trim()) {
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    const t = setTimeout(() => setIsSearching(false), 180);
    return () => clearTimeout(t);
  }, [query]);

  const searchItems: SearchItem[] = useMemo(() => {
    const base: SearchItem[] = [
      {
        id: 'about-org',
        title: 'About Us — Organization, Clinical Network & Security Architecture',
        category: 'Security & Legal',
        description: 'Learn about our healthcare organization, clinical governance, platform reliability, and data security.',
        actionView: 'about',
        keywords: 'about us organization mission clinical governance security performance',
      },
      {
        id: 'legal-privacy',
        title: 'Privacy Policy & Patient Data Governance',
        category: 'Security & Legal',
        description: 'Statutory DISHA, ABDM, private storage buckets, and patient data protection policy.',
        actionView: 'privacy',
        keywords: 'privacy policy gdpr disha abdm data protection cookies',
      },
      {
        id: 'legal-terms',
        title: 'Terms and Conditions of Clinical Use',
        category: 'Security & Legal',
        description: 'NMC telemedicine practice rules, hospital licensing, and emergency SOS usage terms.',
        actionView: 'terms',
        keywords: 'terms conditions legal agreement nmc license',
      },
      {
        id: 'nav-overview',
        title: 'Smart Health Ecosystem Overview',
        category: 'Navigation',
        description: 'Explore IoT biometric telemetry, hospital network, and clinical portals.',
        actionView: 'landing',
        keywords: 'home landing overview smart health ecosystem',
      },
      {
        id: 'nav-register',
        title: 'Register New Patient, Doctor, or Hospital Profile',
        category: 'Navigation',
        description: 'Complete verified onboarding with Aadhaar, NMC license, or hospital registration.',
        actionView: 'register',
        keywords: 'register signup onboarding patient doctor hospital aadhaar',
      },
      {
        id: 'nav-signin',
        title: 'Sign In to Clinical Portal',
        category: 'Navigation',
        description: 'Authenticate via Google Sign-In, password, or 6-digit email OTP.',
        actionCallback: () => onOpenAuth('login'),
        keywords: 'login sign in password otp google authentication',
      },
      {
        id: 'nav-driver',
        title: 'Driver Safety & Drowsiness Prevention Telemetry',
        category: 'IoT Hardware',
        description: 'Real-time steering heart-rate sensor, eye-blink fatigue alerts, and crash SOS.',
        actionView: 'driver',
        keywords: 'driver safety car accident prevention fatigue alcohol sensor',
      },
      {
        id: 'iot-kits',
        title: 'Wearable IoT Pulse, SpO2 & ECG Telemetry Kit',
        category: 'IoT Hardware',
        description: '24/7 continuous vital monitoring with automated hospital dispatch on anomaly.',
        actionView: 'dashboard',
        keywords: 'iot kit spo2 ecg heart rate pulse blood pressure wearable',
      },
      {
        id: 'clinical-opd',
        title: 'Book OPD Appointment & Video Consultation',
        category: 'Clinical Services',
        description: 'Connect with verified cardiologists, neurologists, and general physicians.',
        actionView: 'dashboard',
        keywords: 'doctor appointment opd consultation prescription hospital',
      },
      {
        id: 'emergency-hotline',
        title: '24x7 Emergency Trauma & Ambulance Hotline (1-800-555-9111)',
        category: 'Emergency',
        description: 'Immediate SOS dispatch and voice-activated trauma alert routing.',
        actionCallback: () => onOpenContact(),
        keywords: 'emergency sos ambulance trauma 911 108 hotline voice trigger',
      },
      {
        id: 'route-404',
        title: 'Custom 404 Route Diagnostic & Directory Page (/404)',
        category: 'Navigation',
        description: 'Inspect the custom 404 Not Found page and verified clean URL slug directory.',
        actionView: 'not-found',
        keywords: '404 not found slug directory urls routing',
      },
    ];

    if (isStrictAdmin) {
      base.unshift(
        {
          id: 'admin-center',
          title: 'Master Admin Control Center (aivirtualcare@gmail.com)',
          category: 'Navigation',
          description: 'Paginated directory of hospitals, doctors, patients, and approvals.',
          actionView: 'dashboard',
          keywords: 'admin dashboard directory approvals hospitals doctors patients',
        },
        {
          id: 'admin-db',
          title: 'Cloud Database & Firestore Explorer',
          category: 'Navigation',
          description: 'Inspect paginated live database collections and security compliance.',
          actionView: 'database',
          keywords: 'database firestore collections backup sql security',
        }
      );
    }

    return base;
  }, [isStrictAdmin, onOpenAuth, onOpenContact]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return searchItems;
    return searchItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [query, searchItems]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-70 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-slate-950/60 backdrop-blur-md modal-transition no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Site search"
    >
      <div className="glass-card rounded-xl max-w-2xl w-full border border-slate-300 shadow-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 glass-text-container flex items-center gap-3">
          <Search className="w-5 h-5 text-teal-700 shrink-0" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, security controls, privacy policy, doctors, hospitals..."
            className="w-full px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none"
          />
          {isSearching && (
            <Loader2 className="w-4 h-4 text-teal-600 animate-spin shrink-0" />
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 max-h-96 overflow-y-auto space-y-2">
          {filtered.length === 0 ? (
            <div className="glass-text-container rounded-lg p-6 text-center space-y-2">
              <p className="text-sm font-bold text-slate-800">
                No matching results for "{query}"
              </p>
              <p className="text-xs text-slate-600">
                Try searching for "Security", "Privacy", "Terms", "Register", or "Doctor".
              </p>
            </div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onClose();
                  if (item.actionCallback) {
                    item.actionCallback();
                  } else if (item.actionView) {
                    onNavigate(item.actionView);
                  }
                }}
                className="w-full text-left glass-text-container rounded-lg p-3.5 hover:border-teal-600 transition-all cursor-pointer flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-slate-900">
                      {item.title}
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-teal-100 text-teal-900 border border-teal-300">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
                <span className="text-[11px] font-bold text-teal-700 shrink-0 self-center">
                  Open
                </span>
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2.5 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-600">
          <span>Shortcut: Press <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded font-mono text-[10px]">Ctrl + K</kbd> or <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded font-mono text-[10px]">Esc</kbd></span>
          <span className="font-bold text-slate-700">{filtered.length} result{filtered.length === 1 ? '' : 's'}</span>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   8. EXPANDABLE FAQ SECTION (4-COLUMN CATEGORY MATRIX + ACCORDION + ADMIN CRUD)
   ============================================================================ */
export type FaqCategory = string;

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: FaqCategory;
}

export const FAQ_CATEGORIES: string[] = [
  'General',
  'Emergency SOS',
  'IoT & Telemetry',
  'Registration & Security',
];

export const EXTENDED_FAQ_CATEGORIES: string[] = [
  'General',
  'Emergency SOS',
  'IoT & Telemetry',
  'Registration & Security',
  'Appointments & Telemedicine',
  'Billing & Insurance',
  'Diagnostics & Lab',
  'Driver Safety & Vehicles',
];

export const DEFAULT_FAQ_ITEMS: FaqItem[] = [
  // COLUMN 1: GENERAL (7 Questions)
  {
    id: 'faq-gen-1',
    category: 'General',
    question: 'How does the Smart Health Management & Accident Prevention System work?',
    answer:
      'Our platform unifies wearable IoT vital sign sensors (Heart Rate, SpO2, ECG, Blood Pressure, and Body Temperature), vehicle driver-fatigue telemetry, accredited hospital bed directories, and instant OPD/video consultations into a single real-time clinical ecosystem.',
  },
  {
    id: 'faq-gen-2',
    category: 'General',
    question: 'How do I book an OPD or live video consultation with a verified specialist doctor?',
    answer:
      'From your Patient Portal, browse the Verified Doctors or Accredited Hospitals directory, filter by medical specialization (Cardiology, Neurology, General Medicine, etc.), select your preferred consultation mode (In-Person OPD, Video Consultation, or Audio Call), and choose an available time slot.',
  },
  {
    id: 'faq-gen-3',
    category: 'General',
    question: 'How can I check real-time ICU, Ventilator, Oxygen, and General bed availability?',
    answer:
      'Every accredited hospital in our clinical network updates its live inpatient bed capacities—including General Ward, ICU, Ventilator, and Oxygen-supported beds—directly from the Hospital Command Center so patients and trauma teams see accurate availability.',
  },
  {
    id: 'faq-gen-4',
    category: 'General',
    question: 'Are digital prescriptions issued on the platform valid at pharmacies and diagnostic labs?',
    answer:
      'Yes. Electronic prescriptions generated by NMC-registered doctors include the physician’s Medical Council Registration number, hospital affiliation, clinical diagnosis, medication dosage schedule, and downloadable PDF format compliant with National Medical Commission Telemedicine Practice Guidelines.',
  },
  {
    id: 'faq-gen-5',
    category: 'General',
    question: 'Does the network support cashless health insurance TPAs and government schemes?',
    answer:
      'Yes. Participating hospitals publish their accepted cashless insurance TPAs (Star Health, HDFC ERGO, ICICI Lombard, Niva Bupa, etc.) as well as government schemes such as Ayushman Bharat (PM-JAY), Aarogyasri, CGHS, ECHS, and ESI.',
  },
  {
    id: 'faq-gen-6',
    category: 'General',
    question: 'Can patients consult doctors in their preferred Indian regional language?',
    answer:
      'Yes. Every doctor profile lists supported consultation languages (English, Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, and Urdu) so patients can communicate comfortably.',
  },
  {
    id: 'faq-gen-7',
    category: 'General',
    question: 'How do I order diagnostic lab tests or view lab reports through the platform?',
    answer:
      'Patients and treating physicians can order diagnostic blood panels, ECG, imaging, and pathology tests directly from the portal. Once completed by the hospital lab, structured results and clinician remarks appear immediately in your longitudinal health record.',
  },

  // COLUMN 2: EMERGENCY SOS (7 Questions)
  {
    id: 'faq-sos-1',
    category: 'Emergency SOS',
    question: 'How does the Emergency Voice Trigger and automatic SOS dispatch operate?',
    answer:
      'Clicking the "Voice SOS" button in the top navigation bar activates Web Speech recognition (or instant one-click SOS trigger). Saying "Emergency", "Help", or "SOS" immediately dispatches your live GPS coordinates and vital telemetry to the nearest trauma center and family contacts.',
  },
  {
    id: 'faq-sos-2',
    category: 'Emergency SOS',
    question: 'What happens immediately after an SOS alert is triggered by a patient or vehicle sensor?',
    answer:
      'An active trauma alert is broadcast in real time to your affiliated hospital’s Emergency Command Center, your assigned physician, and the System Administrator, displaying your exact latitude/longitude, latest Heart Rate/SpO2 readings, and ambulance dispatch status.',
  },
  {
    id: 'faq-sos-3',
    category: 'Emergency SOS',
    question: 'Which emergency trauma hotlines should I call during a critical medical or road emergency?',
    answer:
      'In addition to triggering the in-app SOS alert, you can call our 24x7 Emergency Trauma Desk at 1-800-555-9111 or dial national emergency ambulance services (108 / 112) for immediate paramedic dispatch.',
  },
  {
    id: 'faq-sos-4',
    category: 'Emergency SOS',
    question: 'How are my designated family emergency contacts notified during an SOS event?',
    answer:
      'During registration and inside your Patient Profile, you can maintain multiple priority emergency contacts (spouse, parent, sibling). When an SOS event occurs, your emergency contacts receive immediate notification with your live location and receiving hospital details.',
  },
  {
    id: 'faq-sos-5',
    category: 'Emergency SOS',
    question: 'How does the system route emergency cases to the nearest accredited trauma hospital?',
    answer:
      'Using your live GPS coordinates or registered residential PIN code, the emergency router identifies the closest verified hospital with active 24x7 emergency casualty services, available ICU/oxygen beds, and fleet ambulance support.',
  },
  {
    id: 'faq-sos-6',
    category: 'Emergency SOS',
    question: 'Can an SOS alert trigger automatically if my wearable vitals cross critical thresholds?',
    answer:
      'Yes. If continuous IoT telemetry detects severe hypoxia (SpO2 dropping below 88%), extreme tachycardia/bradycardia, or a high-G vehicle collision impact, the system automatically flags a critical emergency alert for immediate medical intervention.',
  },
  {
    id: 'faq-sos-7',
    category: 'Emergency SOS',
    question: 'How is an active SOS alert resolved once emergency medical care has arrived?',
    answer:
      'Attending hospital trauma officers, treating doctors, or the patient (once stabilized) can mark the emergency alert as resolved in the portal, logging the response timestamp and clinical outcome in the permanent audit trail.',
  },

  // COLUMN 3: IOT & TELEMETRY (7 Questions)
  {
    id: 'faq-iot-1',
    category: 'IoT & Telemetry',
    question: 'Can I connect real hardware IoT health kits and vehicle safety sensors?',
    answer:
      'Yes. Both the Patient Dashboard and Driver Safety view support Web Serial USB hardware streaming as well as cloud telemetry ingestion, automatically alerting physicians when vital thresholds exceed safe clinical bounds.',
  },
  {
    id: 'faq-iot-2',
    category: 'IoT & Telemetry',
    question: 'Which vital signs are continuously monitored by the Wearable IoT Health Telemetry Kit?',
    answer:
      'Our clinical IoT kits stream five primary physiological parameters in real time: Heart Rate (BPM), Blood Oxygen Saturation (SpO2 %), Systolic and Diastolic Blood Pressure (mmHg), Core Body Temperature (°F/°C), and ECG rhythm status.',
  },
  {
    id: 'faq-iot-3',
    category: 'IoT & Telemetry',
    question: 'How does the Driver VitalGuard Safety Pod detect driver drowsiness and collision risk?',
    answer:
      'The Driver Safety module monitors steering-wheel pulse sensors, eye-blink fatigue frequency, cabin alcohol vapor levels, and 3-axis accelerometer G-forces to warn drowsy drivers with audible alarms before a road accident occurs.',
  },
  {
    id: 'faq-iot-4',
    category: 'IoT & Telemetry',
    question: 'How does the in-vehicle alcohol and fatigue interlock help prevent road accidents?',
    answer:
      'If the vehicle sensor detects blood-alcohol concentration above the legal threshold or severe micro-sleep eye closure, it triggers an immediate cabin buzzer alert, logs a safety warning, and notifies fleet or family emergency contacts.',
  },
  {
    id: 'faq-iot-5',
    category: 'IoT & Telemetry',
    question: 'What are the clinical threshold limits that trigger an automatic telemetry warning?',
    answer:
      'Clinical warnings are triggered when Heart Rate exceeds 120 BPM or drops below 50 BPM at rest, SpO2 falls below 92%, Systolic Blood Pressure exceeds 150 mmHg, or Body Temperature rises above 100.4°F (38°C).',
  },
  {
    id: 'faq-iot-6',
    category: 'IoT & Telemetry',
    question: 'How do I order or activate a verified Smart Health IoT Kit from the marketplace?',
    answer:
      'Inside the Patient Dashboard, open the IoT Healthcare Kits Marketplace, select your required telemetry kit (Wearable Pulse/SpO2 Pod, Multi-Parameter Home ICU Monitor, or Driver Safety Kit), and complete your order with instant tracking.',
  },
  {
    id: 'faq-iot-7',
    category: 'IoT & Telemetry',
    question: 'Is my historical biometric telemetry saved for review by my treating doctor?',
    answer:
      'Yes. Every telemetry reading and morning health check routine is time-stamped and charted in interactive trend graphs so your doctor can evaluate blood pressure, oxygen saturation, and heart rate stability over time.',
  },

  // COLUMN 4: REGISTRATION & SECURITY (7 Questions)
  {
    id: 'faq-sec-1',
    category: 'Registration & Security',
    question: 'How are patient medical records and clinical communications protected?',
    answer:
      'All patient records, biometric telemetry streams, and digital prescriptions are protected by strict role-based access controls, end-to-end TLS 1.3 encryption in transit, and AES-256 encryption at rest in compliance with DISHA, ABDM, and ISO/IEC 27001 standards.',
  },
  {
    id: 'faq-sec-2',
    category: 'Registration & Security',
    question: 'Why must new users open and scroll through both the Customer Agreement and Privacy Notice pages?',
    answer:
      'Because healthcare involves life-critical telemedicine and protected health information (PHI), every new registrant must open both the Healthcare Customer Agreement and the Patient & Provider Privacy Notice in their dedicated full-page views, scroll through the entire text to the bottom, and explicitly agree to both documents before signing up.',
  },
  {
    id: 'faq-sec-3',
    category: 'Registration & Security',
    question: 'Why do I need to enter the security verification code after choosing my Google account during sign-up?',
    answer:
      'To prevent automated bot registrations and verify account ownership, every new sign-up—including after selecting a Google account—requires completing the visual letters security verification and entering the 6-digit security verification code before accessing the clinical registration form.',
  },
  {
    id: 'faq-sec-4',
    category: 'Registration & Security',
    question: 'How does Passkey authentication work, and who can use it?',
    answer:
      'Registered Doctors and Patients can generate a personal cryptographic Passkey from the top navigation bar once signed in, allowing fast, phishing-resistant sign-in. Institutional Hospital accounts and System Administration use dedicated multi-factor institutional credentials.',
  },
  {
    id: 'faq-sec-5',
    category: 'Registration & Security',
    question: 'How are Doctors and Hospitals verified before their profiles go live in the directory?',
    answer:
      'Hospital registrations undergo credential and license inspection (Clinical Establishments Act, NABH, Fire Safety NOC, PCB) by the System Administrator. Doctor registrations undergo Medical Council license and degree verification by their affiliated Hospital and Admin.',
  },
  {
    id: 'faq-sec-6',
    category: 'Registration & Security',
    question: 'What documents are required for Patient, Doctor, and Hospital registration?',
    answer:
      'Patients upload their Aadhaar Card (and optional health insurance ID); Doctors upload their Government ID, Medical Council Registration Certificate, and Highest Medical Degree; Hospitals upload their Establishment License, NABH Accreditation, PAN/GST, Fire NOC, PCB Certificate, and official logo.',
  },
  {
    id: 'faq-sec-7',
    category: 'Registration & Security',
    question: 'Where can I review the Privacy Policy, Terms and Conditions, and organizational governance?',
    answer:
      'Dedicated About Us (/about-us), Privacy Policy (/privacy-policy), and Terms and Conditions (/terms-and-conditions) pages are accessible from the top navigation bar, breadcrumb bar, and footer, and support one-click printing.',
  },
];

const FAQ_STORAGE_KEY = 'smarthealth_faqs_v2';

export const ExpandableFaqSection: React.FC<{
  isStrictAdmin?: boolean;
  adminEmail?: string;
  embeddedInAdmin?: boolean;
}> = ({ isStrictAdmin = false, adminEmail = '', embeddedInAdmin = false }) => {
  const [faqs, setFaqs] = useState<FaqItem[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(FAQ_STORAGE_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        } catch {
          // Fallback to defaults
        }
      }
    }
    return DEFAULT_FAQ_ITEMS;
  });

  const [openId, setOpenId] = useState<string | null>('faq-gen-1');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [viewLayout, setViewLayout] = useState<'columns' | 'list'>('columns');
  const [faqSearch, setFaqSearch] = useState('');

  // Admin CRUD state
  const [isAdminEditorOpen, setIsAdminEditorOpen] = useState(false);
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [formCategory, setFormCategory] = useState<string>('General');
  const [customCategoryInput, setCustomCategoryInput] = useState<string>('');
  const [isCustomCategory, setIsCustomCategory] = useState<boolean>(false);
  const [formQuestion, setFormQuestion] = useState('');
  const [formAnswer, setFormAnswer] = useState('');
  const [adminStatusMsg, setAdminStatusMsg] = useState<string | null>(null);
  const [adminErrorMsg, setAdminErrorMsg] = useState<string | null>(null);

  // Sync from server on mount & listen for cross-instance FAQ updates
  useEffect(() => {
    fetch('/api/faqs')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.faqs) && data.faqs.length > 0) {
          setFaqs(data.faqs);
          localStorage.setItem(FAQ_STORAGE_KEY, JSON.stringify(data.faqs));
        }
      })
      .catch(() => {
        // Offline or local fallback
      });

    const handleSyncEvent = (e: Event) => {
      const customEv = e as CustomEvent<FaqItem[]>;
      if (Array.isArray(customEv.detail)) {
        setFaqs(customEv.detail);
      }
    };
    window.addEventListener('smarthealth-faqs-updated', handleSyncEvent);
    return () => window.removeEventListener('smarthealth-faqs-updated', handleSyncEvent);
  }, []);

  // Dynamically combine core 4 columns + extended categories + any custom categories created by Admin
  const allAvailableCategories = useMemo(() => {
    const set = new Set<string>(FAQ_CATEGORIES);
    for (const item of faqs) {
      if (item.category && item.category.trim()) {
        set.add(item.category.trim());
      }
    }
    return Array.from(set);
  }, [faqs]);

  const dropdownCategoryOptions = useMemo(() => {
    const set = new Set<string>([...EXTENDED_FAQ_CATEGORIES, ...allAvailableCategories]);
    return Array.from(set);
  }, [allAvailableCategories]);

  const persistFaqs = (updated: FaqItem[], statusNotice?: string) => {
    setFaqs(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(FAQ_STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent('smarthealth-faqs-updated', { detail: updated }));
    }
    if (isStrictAdmin) {
      fetch('/api/faqs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Email': adminEmail || 'aivirtualcare@gmail.com',
        },
        body: JSON.stringify({
          adminEmail: adminEmail || 'aivirtualcare@gmail.com',
          faqs: updated,
        }),
      }).catch(() => {
        // Saved locally
      });
    }
    if (statusNotice) {
      setAdminStatusMsg(statusNotice);
      setTimeout(() => setAdminStatusMsg(null), 4000);
    }
  };

  const handleOpenAddFaq = (defaultCat: string = 'General') => {
    setEditingFaqId(null);
    setAdminErrorMsg(null);
    const initialCat = defaultCat && defaultCat !== 'All' ? defaultCat : 'General';
    setFormCategory(initialCat);
    setIsCustomCategory(false);
    setCustomCategoryInput('');
    setFormQuestion('');
    setFormAnswer('');
    setIsAdminEditorOpen(true);
  };

  const handleOpenEditFaq = (item: FaqItem, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    setAdminErrorMsg(null);
    setEditingFaqId(item.id);
    setFormCategory(item.category || 'General');
    setIsCustomCategory(false);
    setCustomCategoryInput('');
    setFormQuestion(item.question);
    setFormAnswer(item.answer);
    setIsAdminEditorOpen(true);
  };

  const handleSaveFaq = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminErrorMsg(null);

    const resolvedCategory = isCustomCategory
      ? sanitizeStringInput(customCategoryInput.trim())
      : sanitizeStringInput(formCategory.trim());
    const cleanQ = sanitizeStringInput(formQuestion.trim());
    const cleanA = sanitizeStringInput(formAnswer.trim());

    if (!resolvedCategory) {
      setAdminErrorMsg('Please select or enter a question category/type.');
      return;
    }
    if (!cleanQ) {
      setAdminErrorMsg('Please enter the FAQ question title.');
      return;
    }
    if (!cleanA) {
      setAdminErrorMsg('Please enter the detailed answer.');
      return;
    }

    if (editingFaqId) {
      const updated = faqs.map((f) =>
        f.id === editingFaqId
          ? { ...f, category: resolvedCategory, question: cleanQ, answer: cleanA }
          : f
      );
      persistFaqs(updated, `Updated FAQ question in "${resolvedCategory}".`);
      setOpenId(editingFaqId);
    } else {
      const newFaq: FaqItem = {
        id: `faq-custom-${Date.now()}`,
        category: resolvedCategory,
        question: cleanQ,
        answer: cleanA,
      };
      const updated = [newFaq, ...faqs];
      persistFaqs(updated, `Added new FAQ question to "${resolvedCategory}".`);
      setOpenId(newFaq.id);
    }

    // Ensure the active category filter does not hide the newly added/edited question
    if (selectedCategory !== 'All' && selectedCategory !== resolvedCategory) {
      setSelectedCategory('All');
    }
    if (faqSearch.trim()) {
      setFaqSearch('');
    }

    setIsAdminEditorOpen(false);
    setEditingFaqId(null);
    setFormQuestion('');
    setFormAnswer('');
    setIsCustomCategory(false);
    setCustomCategoryInput('');
  };

  const handleDeleteFaq = (id: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    const updated = faqs.filter((f) => f.id !== id);
    persistFaqs(updated, 'FAQ question deleted.');
  };

  const handleResetDefaultFaqs = () => {
    setSelectedCategory('All');
    setFaqSearch('');
    persistFaqs(DEFAULT_FAQ_ITEMS, 'Restored all 28 default clinical FAQs across all 4 columns.');
  };

  const categories = ['All', ...allAvailableCategories];

  const filteredFaqs = useMemo(() => {
    return faqs.filter((item) => {
      const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesQuery =
        !faqSearch.trim() ||
        item.question.toLowerCase().includes(faqSearch.toLowerCase()) ||
        item.answer.toLowerCase().includes(faqSearch.toLowerCase()) ||
        item.category.toLowerCase().includes(faqSearch.toLowerCase());
      return matchesCat && matchesQuery;
    });
  }, [faqs, selectedCategory, faqSearch]);

  const countByCategory = useMemo(() => {
    const counts: Record<string, number> = { All: faqs.length };
    for (const cat of allAvailableCategories) {
      counts[cat] = faqs.filter((f) => f.category === cat).length;
    }
    return counts;
  }, [faqs, allAvailableCategories]);

  const renderFaqCard = (faq: FaqItem) => {
    const isExpanded = openId === faq.id;
    return (
      <div
        key={faq.id}
        className="glass-text-container rounded-lg border border-slate-200 overflow-hidden transition-all"
      >
        <div
          role="button"
          tabIndex={0}
          aria-expanded={isExpanded}
          onClick={() => setOpenId(isExpanded ? null : faq.id)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setOpenId(isExpanded ? null : faq.id);
            }
          }}
          className="w-full px-3.5 py-3 text-left flex items-start justify-between gap-2.5 cursor-pointer hover:bg-slate-50/80 transition-colors"
        >
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="inline-block text-[10px] font-mono font-bold uppercase text-teal-800 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200">
                {faq.category}
              </span>
              {isStrictAdmin && (
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={(e) => handleOpenEditFaq(faq, e)}
                    className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-teal-700 hover:bg-teal-800 text-white flex items-center gap-1 cursor-pointer shadow-2xs"
                    title="Edit this FAQ question"
                  >
                    <Edit3 className="w-2.5 h-2.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteFaq(faq.id, e)}
                    className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 flex items-center gap-0.5 cursor-pointer"
                    title="Delete this FAQ question"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                </div>
              )}
            </div>
            <p className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">
              {faq.question}
            </p>
          </div>
          <div className="p-1 rounded-md bg-slate-100 text-slate-700 shrink-0 mt-0.5">
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 text-teal-700" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </div>
        </div>

        {isExpanded && (
          <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-200 space-y-2.5">
            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              {faq.answer}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              {isStrictAdmin ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => handleOpenEditFaq(faq, e)}
                    className="px-2.5 py-1 rounded text-[11px] font-bold bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-300 flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Edit Question & Answer</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteFaq(faq.id, e)}
                    className="px-2.5 py-1 rounded text-[11px] font-bold bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                </div>
              ) : (
                <span />
              )}
              <CopyButton
                text={`${faq.question}\n${faq.answer}`}
                label="Copy Answer"
              />
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <section
      aria-labelledby="faq-heading"
      className={
        embeddedInAdmin
          ? 'w-full no-print'
          : 'max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-4 no-print'
      }
    >
      <div className="glass-card rounded-xl p-6 sm:p-8 border border-slate-300/80 shadow-lg space-y-5">
        <div className="glass-text-container rounded-lg p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-teal-800">
              <HelpCircle className="w-4 h-4 text-teal-700" />
              <span>
                Clinical Knowledge Base · {faqs.length} Verified Questions Across {allAvailableCategories.length} Columns
              </span>
            </div>
            <h2 id="faq-heading" className="text-lg sm:text-xl font-black text-slate-900">
              Frequently Asked Questions
            </h2>
            <p className="text-xs text-slate-600">
              Explore comprehensive answers across General Care, Emergency SOS, IoT &amp; Telemetry, Registration &amp; Security, and additional clinical topics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="search"
                value={faqSearch}
                onChange={(e) => setFaqSearch(e.target.value)}
                placeholder="Search all FAQ columns..."
                className="w-full pl-9 pr-3 py-2 rounded-lg text-xs font-semibold text-slate-800"
              />
            </div>

            <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewLayout('columns')}
                className={`px-2.5 py-1.5 rounded-md text-xs font-bold flex items-center gap-1 cursor-pointer ${
                  viewLayout === 'columns'
                    ? 'bg-teal-800 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
                title="Multi-Column Category View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Columns</span>
              </button>
              <button
                type="button"
                onClick={() => setViewLayout('list')}
                className={`px-2.5 py-1.5 rounded-md text-xs font-bold flex items-center gap-1 cursor-pointer ${
                  viewLayout === 'list'
                    ? 'bg-teal-800 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
                title="Single List View"
              >
                <List className="w-3.5 h-3.5" />
                <span>List</span>
              </button>
            </div>
          </div>
        </div>

        {/* Admin FAQ Management Bar (Strictly visible only for Master Admin aivirtualcare@gmail.com) */}
        {isStrictAdmin && (
          <div className="p-4 rounded-xl bg-teal-50/90 border border-teal-300 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-xs font-black text-teal-950 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-teal-700" />
                  <span>Master Admin FAQ Management Console (aivirtualcare@gmail.com)</span>
                </div>
                <p className="text-[11px] text-teal-800">
                  Click "Add New FAQ Question" or "+ Add" on any column to add questions of any category/type, or click "Edit" on any question card to update it.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleOpenAddFaq(
                      selectedCategory !== 'All' ? selectedCategory : 'General'
                    )
                  }
                  className="px-3.5 py-2 rounded-lg text-xs font-extrabold bg-teal-800 hover:bg-teal-900 text-white flex items-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add New FAQ Question</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetDefaultFaqs}
                  className="px-3 py-2 rounded-lg text-xs font-bold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-teal-700" />
                  <span>Reset Default FAQs</span>
                </button>
              </div>
            </div>

            {/* Quick Add Buttons for Each Category Type */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-teal-200/80">
              <span className="text-[11px] font-extrabold text-teal-900 mr-1">
                Quick Add by Type:
              </span>
              {dropdownCategoryOptions.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleOpenAddFaq(cat)}
                  className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-white hover:bg-teal-100 text-teal-900 border border-teal-300 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus className="w-3 h-3 text-teal-700" />
                  <span>{cat}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setEditingFaqId(null);
                  setAdminErrorMsg(null);
                  setIsCustomCategory(true);
                  setCustomCategoryInput('');
                  setFormQuestion('');
                  setFormAnswer('');
                  setIsAdminEditorOpen(true);
                }}
                className="px-2.5 py-1 rounded-md text-[11px] font-extrabold bg-teal-900 hover:bg-slate-900 text-white flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Plus className="w-3 h-3" />
                <span>+ New Custom Category Type</span>
              </button>
            </div>

            {adminStatusMsg && (
              <div className="p-2.5 rounded-lg bg-emerald-100 border border-emerald-300 text-emerald-950 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{adminStatusMsg}</span>
              </div>
            )}
          </div>
        )}

        {/* Dedicated High-Priority Modal for Add / Edit FAQ Question (Always Visible in Viewport) */}
        {isStrictAdmin && isAdminEditorOpen && (
          <div
            className="fixed inset-0 z-80 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm no-print"
            role="dialog"
            aria-modal="true"
            aria-label={editingFaqId ? 'Edit FAQ Question' : 'Add New FAQ Question'}
          >
            <div className="bg-white rounded-2xl max-w-xl w-full p-6 border border-slate-300 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase text-teal-700 block">
                    Master Admin FAQ Editor · aivirtualcare@gmail.com
                  </span>
                  <h3 className="text-base font-black text-slate-900">
                    {editingFaqId ? 'Edit Existing FAQ Question & Answer' : 'Add New FAQ Question'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAdminEditorOpen(false)}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {adminErrorMsg && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-800 text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{adminErrorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSaveFaq} className="space-y-4">
                <div className="space-y-2">
                  <label className="block text-xs font-extrabold text-slate-800">
                    1. Select Question Type / Column Category *
                  </label>
                  <select
                    value={isCustomCategory ? '__custom__' : formCategory}
                    onChange={(e) => {
                      if (e.target.value === '__custom__') {
                        setIsCustomCategory(true);
                      } else {
                        setIsCustomCategory(false);
                        setFormCategory(e.target.value);
                      }
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs font-bold bg-slate-50 border border-slate-300 text-slate-900"
                  >
                    {dropdownCategoryOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                    <option value="__custom__">+ Create New Custom Category / Question Type...</option>
                  </select>

                  {isCustomCategory && (
                    <div className="pt-1">
                      <label className="block text-[11px] font-bold text-teal-900 mb-1">
                        New Custom Question Type / Column Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={customCategoryInput}
                        onChange={(e) => setCustomCategoryInput(e.target.value)}
                        placeholder="e.g., Pharmacy & Prescriptions, Insurance Claims, Mental Health..."
                        className="w-full px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-teal-500 text-slate-900"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-800 mb-1">
                    2. Question Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formQuestion}
                    onChange={(e) => setFormQuestion(e.target.value)}
                    placeholder="Enter the clinical FAQ question..."
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-slate-50 border border-slate-300 text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-800 mb-1">
                    3. Detailed Clinical Answer *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formAnswer}
                    onChange={(e) => setFormAnswer(e.target.value)}
                    placeholder="Provide a clear, comprehensive answer..."
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs font-medium bg-slate-50 border border-slate-300 text-slate-900"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setIsAdminEditorOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-xs font-extrabold bg-teal-800 hover:bg-teal-900 text-white flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{editingFaqId ? 'Save Updated FAQ' : 'Add & Publish FAQ'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Category Filter Tabs with Question Counts */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === cat
                  ? 'bg-teal-800 text-white shadow-2xs'
                  : 'glass-text-container text-slate-700 hover:text-slate-900'
              }`}
            >
              <span>{cat}</span>
              <span
                className={`px-1.5 py-0.2 rounded text-[10px] font-mono ${
                  selectedCategory === cat
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-200/80 text-slate-700'
                }`}
              >
                {countByCategory[cat] || 0}
              </span>
            </button>
          ))}
        </div>

        {/* Multi-Column Categorized Layout or Filtered List Layout */}
        {filteredFaqs.length === 0 ? (
          <div className="glass-text-container rounded-lg p-6 text-center text-xs text-slate-600 font-semibold">
            No FAQ items match your search filter.
          </div>
        ) : viewLayout === 'columns' && selectedCategory === 'All' && !faqSearch.trim() ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
            {allAvailableCategories.map((colCategory) => {
              const colItems = filteredFaqs.filter((f) => f.category === colCategory);
              return (
                <div
                  key={colCategory}
                  className="glass-text-container rounded-xl p-3.5 border border-slate-300/80 space-y-2.5"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                    <div>
                      <h3 className="text-xs font-black uppercase tracking-wider text-teal-900">
                        {colCategory}
                      </h3>
                      <p className="text-[11px] text-slate-500 font-semibold">
                        {colItems.length} Question{colItems.length === 1 ? '' : 's'}
                      </p>
                    </div>
                    {isStrictAdmin && (
                      <button
                        type="button"
                        onClick={() => handleOpenAddFaq(colCategory)}
                        className="px-2.5 py-1 rounded text-[10px] font-extrabold bg-teal-800 hover:bg-teal-900 text-white flex items-center gap-1 cursor-pointer shadow-2xs"
                        title={`Add question to ${colCategory}`}
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add</span>
                      </button>
                    )}
                  </div>
                  <div className="space-y-2">
                    {colItems.map((faq) => renderFaqCard(faq))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredFaqs.map((faq) => renderFaqCard(faq))}
          </div>
        )}
      </div>
    </section>
  );
};

/* ============================================================================
   9. SIMPLE COOKIE BANNER
   ============================================================================ */
export const SimpleCookieBanner: React.FC = () => {
  const [consent, setConsent] = useState<string | null>(() => {
    if (typeof window === 'undefined') return 'accepted';
    return localStorage.getItem('smarthealth_cookie_consent');
  });

  const handleChoice = (choice: 'all' | 'essential') => {
    localStorage.setItem('smarthealth_cookie_consent', choice);
    setConsent(choice);
  };

  if (consent) return null;

  return (
    <div
      role="region"
      aria-label="Cookie consent banner"
      className="fixed bottom-20 md:bottom-5 left-4 right-4 md:left-6 md:right-auto md:max-w-md z-60 bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-300 dark:border-slate-700 shadow-2xl modal-transition no-print space-y-3"
    >
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-teal-100 text-teal-800 shrink-0">
          <Cookie className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h3 className="text-xs sm:text-sm font-extrabold text-slate-900">
            Clinical Session & Cookie Preferences
          </h3>
          <p className="text-[11px] sm:text-xs text-slate-700 leading-relaxed">
            We use essential session cookies to keep your clinical portal authenticated, remember your theme preference, and attribute UTM healthcare campaigns.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={() => handleChoice('essential')}
          className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 transition-all cursor-pointer"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => handleChoice('all')}
          className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 shadow-2xs transition-all cursor-pointer"
        >
          Accept All
        </button>
      </div>
    </div>
  );
};

/* ============================================================================
   10. BACK TO TOP BUTTON
   ============================================================================ */
export const BackToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 260);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      title="Back to top"
      className="fixed bottom-20 right-5 z-50 px-3 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 shadow-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold no-print"
    >
      <ArrowUp className="w-4 h-4 text-teal-400" />
      <span className="hidden sm:inline">Top</span>
    </button>
  );
};

/* ============================================================================
   11. FLOATING CONTACT BUTTON & SUPPORT MODAL (With CAPTCHA on Public Form)
   ============================================================================ */
export const FloatingContactWidget: React.FC<{
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  utmData: UtmParams;
}> = ({ isOpen, onOpen, onClose, utmData }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Clinical Support & Appointment Help');
  const [securityPin, setSecurityPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [message, setMessage] = useState('');
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [captchaErrorTriggered, setCaptchaErrorTriggered] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<{
    ticketId: string;
    submittedAt: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const cleanName = sanitizeStringInput(name.trim());
    const cleanMsg = sanitizeStringInput(message.trim());

    if (!cleanName || cleanName.length < 2) {
      setFormError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address so our clinical desk can reply.');
      return;
    }
    if (!cleanMsg || cleanMsg.length < 10) {
      setFormError('Please provide a clear message (at least 10 characters).');
      return;
    }
    if (!captchaVerified) {
      setCaptchaErrorTriggered(true);
      setFormError('The CAPTCHA code you entered is wrong. Please enter the exact letters shown in the image.');
      return;
    }
    setCaptchaErrorTriggered(false);

    setIsSubmitting(true);
    try {
      const res = await api.submitSupportTicket({
        name: cleanName,
        email: email.trim().toLowerCase(),
        category: topic,
        message: cleanMsg,
        passcode: securityPin.trim() || undefined,
      });
      setFormSuccess({
        ticketId: res.ticketId,
        submittedAt: new Date(res.submittedAt || Date.now()).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      });
      setMessage('');
      setSecurityPin('');
    } catch (err: any) {
      setFormError(err?.message || 'Unable to submit support ticket right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={onOpen}
        aria-label="Open 24x7 Clinical Contact & Support"
        className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-xs shadow-xl border border-teal-600 flex items-center gap-2 cursor-pointer no-print"
      >
        <MessageSquare className="w-4 h-4 text-teal-200" />
        <span>Contact Support</span>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md modal-transition no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
        >
          <div className="glass-card rounded-xl max-w-lg w-full border border-slate-300 shadow-2xl overflow-hidden">
            <div className="glass-dark-panel text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-white/15 border border-white/25">
                  <MessageSquare className="w-5 h-5 text-teal-300" />
                </div>
                <div>
                  <h3 id="contact-modal-title" className="text-base font-black">
                    24x7 Clinical Support & Help Desk
                  </h3>
                  <p className="text-xs text-teal-200">
                    Patient, Doctor & Hospital Assistance Desk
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

            <div className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
              <div className="glass-text-container rounded-lg p-3.5 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5">
                    <PhoneCall className="w-3.5 h-3.5 text-rose-600" />
                    <span>ER Hotline: <strong>1-800-555-9111</strong></span>
                  </span>
                  <CopyButton text="1-800-555-9111" label="Copy Hotline" />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-teal-700" />
                    <span>Admin Desk: <strong className="font-mono">aivirtualcare@gmail.com</strong></span>
                  </span>
                  <CopyButton text="aivirtualcare@gmail.com" label="Copy Email" />
                </div>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-800 text-xs font-bold flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-extrabold text-rose-950">Form Validation Error</p>
                    <p className="mt-0.5 font-medium">{formError}</p>
                  </div>
                </div>
              )}

              {formSuccess && (
                <div
                  role="status"
                  className="p-4 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs space-y-2.5"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-extrabold text-emerald-950 text-sm">
                        Inquiry Dispatched Successfully
                      </p>
                      <p className="text-emerald-800 leading-relaxed">
                        Your clinical support request has been logged at {formSuccess.submittedAt}. Our team will respond to <strong>{email}</strong> shortly.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-emerald-200">
                    <span className="font-mono font-bold text-slate-800">
                      Ticket ID: {formSuccess.ticketId}
                    </span>
                    <CopyButton text={formSuccess.ticketId} label="Copy Ticket ID" />
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="glass-text-container rounded-lg p-4 space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setFormError(null);
                      }}
                      placeholder="Full Name"
                      className="w-full px-3 py-2 rounded-lg text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setFormError(null);
                      }}
                      placeholder="contact@shm-systems.org"
                      className="w-full px-3 py-2 rounded-lg text-xs font-mono font-semibold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Inquiry Category
                    </label>
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-xs font-semibold"
                    >
                      <option value="Clinical Support & Appointment Help">Clinical Support & Appointment Help</option>
                      <option value="Hospital & Doctor Verification">Hospital & Doctor Verification</option>
                      <option value="IoT Telemetry Kit Setup">IoT Telemetry Kit Setup</option>
                      <option value="Security & Privacy Inquiry">Security & Privacy Inquiry</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Optional Support Passcode
                    </label>
                    <div className="relative">
                      <input
                        type={showPin ? 'text' : 'password'}
                        value={securityPin}
                        onChange={(e) => setSecurityPin(e.target.value)}
                        placeholder="Optional 4-digit PIN"
                        className="w-full pl-3 pr-9 py-2 rounded-lg text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPin((p) => !p)}
                        aria-label={showPin ? 'Hide passcode' : 'Show passcode'}
                        className="absolute right-2.5 top-2 text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Message Details *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      setFormError(null);
                    }}
                    placeholder="Describe your clinical inquiry or technical issue..."
                    className="w-full px-3 py-2 rounded-lg text-xs font-medium"
                  />
                </div>

                <PublicFormCaptcha
                  verified={captchaVerified}
                  showError={captchaErrorTriggered}
                  onVerifiedChange={(v) => {
                    setCaptchaVerified(v);
                    if (v) {
                      setCaptchaErrorTriggered(false);
                      setFormError(null);
                    }
                  }}
                />

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-lg text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 rounded-lg text-xs font-extrabold text-white bg-teal-700 hover:bg-teal-800 shadow-2xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

/* ============================================================================
   12. LAST UPDATED DATE, LEGAL LINKS, CUSTOM DOMAIN & UTM FOOTER BAR
   ============================================================================ */
export const LastUpdatedAndUtmBar: React.FC<{
  utmData: UtmParams;
  onResetCookies: () => void;
  onNavigate?: (view: string) => void;
}> = ({ onResetCookies, onNavigate }) => {
  const lastUpdatedDate = 'November 10, 2026';

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-4 border-t border-slate-300/80 text-[11px] text-slate-700">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 font-bold text-slate-800 bg-white px-2.5 py-1 rounded-md border border-slate-300">
          <Clock className="w-3.5 h-3.5 text-teal-700" />
          <span>Last updated: {lastUpdatedDate}</span>
        </span>
        <a
          href="/sitemap.xml"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 cursor-pointer"
        >
          <span>sitemap.xml</span>
        </a>
        <a
          href="/robots.txt"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 cursor-pointer"
        >
          <span>robots.txt</span>
        </a>
        <a
          href="/llms.txt"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 cursor-pointer"
        >
          <span>llms.txt</span>
        </a>
      </div>

      <div className="flex flex-wrap items-center gap-2 no-print">
        {onNavigate && (
          <>
            <a
              href="/about-us"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('about');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
              <span>About Us</span>
            </a>
            <a
              href="/privacy-policy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('privacy');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-teal-700" />
              <span>Privacy Policy</span>
            </a>
            <a
              href="/terms-and-conditions"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('terms');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5 text-teal-700" />
              <span>Terms &amp; Conditions</span>
            </a>
            <a
              href="/404"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('not-found');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 cursor-pointer"
            >
              <span>404 Page</span>
            </a>
          </>
        )}

        <CopyButton
          text="1-800-555-9111"
          label="Copy ER Hotline"
          copiedLabel="Copied"
        />
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5 text-teal-700" />
          <span>Print</span>
        </button>
        <button
          type="button"
          onClick={onResetCookies}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 cursor-pointer"
        >
          <Cookie className="w-3 h-3 text-amber-600" />
          <span>Cookie Settings</span>
        </button>
      </div>
    </div>
  );
};
