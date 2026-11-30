import React, { useState, useRef, useEffect } from 'react';
import {
  HeartPulse,
  ShieldCheck,
  Building2,
  Stethoscope,
  User as UserIcon,
  LogOut,
  LogIn,
  UserPlus,
  Car,
  ChevronDown,
  Activity,
  Database,
  Search,
  Menu,
  X,
  HelpCircle,
  FileText,
  Scale,
  Info,
  KeyRound,
  Camera,
} from 'lucide-react';
import { useAuth, isAuthorizedAdminEmail } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { EmergencyVoiceTrigger } from './EmergencyVoiceTrigger';
import { DarkModeToggle, ConfirmationModal } from './WebsiteEnhancements';
import { PasskeyManagerModal } from './PasskeyManagerModal';
import { isPasskeyEligibleRole } from '../../utils/security';
import {
  compressImageFileToDataUrl,
  getHospitalDisplayLogo,
  getHospitalDisplayName,
} from '../../utils/userProfileSync';

interface HeaderProps {
  onOpenAuth: (mode: 'login' | 'register') => void;
  activeView: string;
  setActiveView: (view: string) => void;
  onOpenProfile: () => void;
  onOpenGoogleChange: () => void;
  isDark?: boolean;
  onToggleDark?: () => void;
  onOpenSearch?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenAuth,
  activeView,
  setActiveView,
  onOpenProfile,
  onOpenGoogleChange,
  isDark = false,
  onToggleDark,
  onOpenSearch,
}) => {
  const { user, isAuthenticated, logout, updateProfile } = useAuth();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [isPasskeyModalOpen, setIsPasskeyModalOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const headerAvatarInputRef = useRef<HTMLInputElement>(null);

  const displayName = user
    ? user.role === 'hospital'
      ? getHospitalDisplayName(user) || user.name
      : user.name
    : '';
  const displayAvatar = user
    ? (user.role === 'hospital' ? getHospitalDisplayLogo(user) : user.avatarUrl) ||
      `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(displayName || 'User')}`
    : '';

  const handleHeaderAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) return;
    setUploadingAvatar(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 512, 0.82);
      if (dataUrl) {
        const updatePayload: any = { avatarUrl: dataUrl };
        if (user.role === 'hospital') {
          updatePayload.hospitalProfile = {
            ...(user.hospitalProfile || {}),
            logoUrl: dataUrl,
          };
        }
        await updateProfile(updatePayload);
      }
    } catch {
      // ignore
    } finally {
      setUploadingAvatar(false);
      setIsUserMenuOpen(false);
    }
  };

  // Admin pages strictly hidden unless signed in as aivirtualcare@gmail.com
  const isStrictAdmin = !!(user && user.role === 'admin' && isAuthorizedAdminEmail(user.email));

  // Passkey option strictly for Doctors and Patients only (never for Hospitals or Admin)
  const canUsePasskey = !!(isAuthenticated && user && isPasskeyEligibleRole(user.role));

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return {
          icon: <ShieldCheck className="w-3.5 h-3.5 text-teal-800" />,
          label: 'Master Admin',
        };
      case 'hospital':
        return {
          icon: <Building2 className="w-3.5 h-3.5 text-amber-700" />,
          label: 'Hospital Mgmt',
        };
      case 'doctor':
        return {
          icon: <Stethoscope className="w-3.5 h-3.5 text-sky-700" />,
          label: 'Physician',
        };
      case 'patient':
      default:
        return {
          icon: <UserIcon className="w-3.5 h-3.5 text-emerald-700" />,
          label: 'Patient',
        };
    }
  };

  const badge = user ? getRoleBadge(user.role) : null;

  const handleMobileNav = (view: string) => {
    setActiveView(view);
    setIsMobileMenuOpen(false);
  };

  const scrollToFaq = () => {
    setIsMobileMenuOpen(false);
    const faqEl = document.getElementById('faq-heading');
    if (faqEl) {
      faqEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      setActiveView('landing');
      setTimeout(() => {
        document.getElementById('faq-heading')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    }
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 bg-white/95 backdrop-blur-2xl border-b border-slate-200/90 transition-shadow duration-200 ${
          isScrolled
            ? 'shadow-[0_10px_28px_-8px_rgba(15,23,42,0.14)]'
            : 'shadow-[0_4px_18px_-8px_rgba(15,23,42,0.08)]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 min-h-16 py-2.5">
            {/* Zone 1: Brand Wordmark */}
            <button
              type="button"
              onClick={() => setActiveView(user ? 'dashboard' : 'landing')}
              className="order-1 flex items-center gap-2 group text-left cursor-pointer whitespace-nowrap shrink-0"
            >
              <div className="p-1.5 sm:p-2 bg-slate-900 rounded-lg shadow-xs text-white border border-slate-700">
                <HeartPulse className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />
              </div>
              <span className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight whitespace-nowrap shrink-0">
                SmartHealth <span className="text-emerald-700 font-black">Care</span>
              </span>
            </button>

            {/* Zone 2: Responsive Flex-Wrap Primary Navigation Links (Zero collision on all viewports) */}
            <nav
              aria-label="Primary Navigation"
              className="order-3 xl:order-2 w-full xl:w-auto flex flex-wrap items-center gap-x-2 sm:gap-x-3 gap-y-1.5 pt-2 xl:pt-0 border-t border-slate-200/80 xl:border-t-0 text-xs font-semibold text-slate-700 min-w-0"
            >
              {isStrictAdmin && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveView('dashboard')}
                    className={`px-2.5 py-1.5 sm:py-2 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      activeView === 'dashboard' || activeView === 'admin'
                        ? 'bg-slate-900 text-white font-bold shadow-2xs'
                        : 'hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Admin</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveView('database')}
                    className={`px-2.5 py-1.5 sm:py-2 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      activeView === 'database'
                        ? 'bg-emerald-800 text-white font-bold shadow-2xs'
                        : 'hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Database className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Cloud DB</span>
                  </button>
                </>
              )}

              {user?.role === 'hospital' && (
                <button
                  type="button"
                  onClick={() => setActiveView('dashboard')}
                  className={`px-2.5 py-1.5 sm:py-2 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeView === 'dashboard'
                      ? 'bg-amber-700 text-white font-bold shadow-2xs'
                      : 'hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5 text-amber-500" />
                  <span>Hospital Portal</span>
                </button>
              )}

              {user?.role === 'doctor' && (
                <button
                  type="button"
                  onClick={() => setActiveView('dashboard')}
                  className={`px-2.5 py-1.5 sm:py-2 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeView === 'dashboard'
                      ? 'bg-slate-900 text-white font-bold shadow-2xs'
                      : 'hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Stethoscope className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Doctor Portal</span>
                </button>
              )}

              {user && user.role === 'patient' && (
                <button
                  type="button"
                  onClick={() => setActiveView('dashboard')}
                  className={`px-2.5 py-1.5 sm:py-2 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeView === 'dashboard'
                      ? 'bg-emerald-700 text-white font-bold shadow-2xs'
                      : 'hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Patient Care</span>
                </button>
              )}

              {user && user.role !== 'hospital' && (
                <button
                  type="button"
                  onClick={() => setActiveView('driver')}
                  className={`px-2.5 py-1.5 sm:py-2 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeView === 'driver'
                      ? 'bg-slate-900 text-white font-bold shadow-2xs'
                      : 'hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Car className="w-3.5 h-3.5 text-sky-600" />
                  <span>Driver Safety</span>
                </button>
              )}

              {!user && (
                <button
                  type="button"
                  onClick={() => setActiveView('landing')}
                  className={`px-2.5 py-1.5 sm:py-2 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeView === 'landing' || activeView === 'dashboard'
                      ? 'bg-slate-900 text-white font-bold shadow-2xs'
                      : 'hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <HeartPulse className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Home</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveView('about')}
                className={`px-2.5 py-1.5 sm:py-2 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeView === 'about'
                    ? 'bg-slate-900 text-white font-bold shadow-2xs'
                    : 'hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Info className="w-3.5 h-3.5 text-emerald-700" />
                <span>About Us</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveView('privacy')}
                className={`px-2.5 py-1.5 sm:py-2 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeView === 'privacy'
                    ? 'bg-slate-900 text-white font-bold shadow-2xs'
                    : 'hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5 text-slate-600" />
                <span>Privacy</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveView('terms')}
                className={`px-2.5 py-1.5 sm:py-2 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeView === 'terms'
                    ? 'bg-slate-900 text-white font-bold shadow-2xs'
                    : 'hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Scale className="w-3.5 h-3.5 text-slate-600" />
                <span>Terms</span>
              </button>
            </nav>

            {/* Zone 3: Crisp Side Utility Symbols (Search, Theme, Passkey, Voice SOS) + User Menu */}
            <div className="order-2 xl:order-3 flex flex-wrap items-center justify-end gap-2 sm:gap-2.5 shrink-0 no-print">
              {onOpenSearch && (
                <button
                  type="button"
                  onClick={onOpenSearch}
                  aria-label="Open Site Search"
                  title="Site Search (Ctrl + K)"
                  className="h-9 w-9 xl:w-auto xl:px-3 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-100 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                >
                  <Search className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span className="hidden xl:inline">Search</span>
                </button>
              )}

              {onToggleDark && (
                <DarkModeToggle isDark={isDark} onToggle={onToggleDark} />
              )}

              {/* Passkey Button: Strictly visible ONLY for logged-in Doctors and Patients */}
              {canUsePasskey && (
                <button
                  type="button"
                  onClick={() => setIsPasskeyModalOpen(true)}
                  title="Manage Personal Passkey"
                  className="h-9 w-9 xl:w-auto xl:px-3 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/70 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                >
                  <KeyRound className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span className="hidden xl:inline">Passkey</span>
                </button>
              )}

              <EmergencyVoiceTrigger variant="header" />

              {isAuthenticated && user ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-lg bg-white hover:bg-slate-100 transition-all border border-slate-300 shadow-2xs cursor-pointer"
                  >
                    <img
                      src={displayAvatar}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-md border border-slate-300 object-cover"
                    />
                    <div className="hidden sm:block text-left pr-1">
                      <p className="text-xs font-bold text-slate-900 leading-tight max-w-[115px] truncate">
                        {displayName}
                      </p>
                      <p className="text-[10px] text-slate-600 capitalize leading-tight flex items-center gap-1">
                        <span>{badge?.label || user.role}</span>
                        <span aria-hidden="true">|</span>
                        <span className="text-emerald-700 font-bold">Active</span>
                      </p>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                  </button>

                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-300 shadow-2xl rounded-xl py-2 z-50 text-xs modal-transition">
                      <input
                        ref={headerAvatarInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/jpg"
                        onChange={handleHeaderAvatarUpload}
                        className="hidden"
                      />
                      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center gap-3">
                        <div className="relative shrink-0">
                          <img
                            src={displayAvatar}
                            alt={displayName}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-lg border border-slate-300 object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => headerAvatarInputRef.current?.click()}
                            title="Upload Profile Photo"
                            className="absolute -bottom-1 -right-1 p-1 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white shadow cursor-pointer"
                          >
                            <Camera className="w-2.5 h-2.5" />
                          </button>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="font-bold text-slate-900 text-sm truncate">{displayName}</span>
                            <span className="text-[10px] font-mono font-bold uppercase text-emerald-800 shrink-0">
                              {user.role}
                            </span>
                          </div>
                          <p className="text-slate-600 text-[11px] truncate font-mono">{user.email}</p>
                        </div>
                      </div>

                      <div className="p-1.5 space-y-0.5">
                        <button
                          type="button"
                          onClick={() => headerAvatarInputRef.current?.click()}
                          disabled={uploadingAvatar}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-emerald-900 bg-emerald-50/70 hover:bg-emerald-100 rounded-lg font-bold transition-colors text-left cursor-pointer"
                        >
                          <Camera className="w-4 h-4 text-emerald-700" />
                          <span>{uploadingAvatar ? 'Uploading Photo...' : 'Upload / Change Profile Photo'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            onOpenProfile();
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-slate-800 hover:bg-slate-100 rounded-lg font-medium transition-colors text-left cursor-pointer"
                        >
                          <UserIcon className="w-4 h-4 text-emerald-700" />
                          <span>My Profile & Registration Details</span>
                        </button>

                        {/* Passkey Option inside User Menu ONLY for Doctors and Patients */}
                        {canUsePasskey && (
                          <button
                            type="button"
                            onClick={() => {
                              setIsUserMenuOpen(false);
                              setIsPasskeyModalOpen(true);
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-slate-800 hover:bg-slate-100 rounded-lg font-medium transition-colors text-left cursor-pointer"
                          >
                            <KeyRound className="w-4 h-4 text-emerald-700" />
                            <span>Manage Personal Passkey</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            onOpenGoogleChange();
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-slate-800 hover:bg-slate-100 rounded-lg font-medium transition-colors text-left cursor-pointer"
                        >
                          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                            <path
                              fill="#4285F4"
                              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                            />
                            <path
                              fill="#34A853"
                              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                            />
                            <path
                              fill="#FBBC05"
                              d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                            />
                            <path
                              fill="#EA4335"
                              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                            />
                          </svg>
                          <span>Switch / Change Google Account</span>
                        </button>
                      </div>

                      <div className="p-1.5 border-t border-slate-200 mt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            setIsLogoutConfirmOpen(true);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-rose-700 hover:bg-rose-50 rounded-lg font-bold transition-colors text-left cursor-pointer"
                        >
                          <LogOut className="w-4 h-4 text-rose-700" />
                          <span>Sign Out / Log Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="hidden md:flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="h-9 px-3 text-xs font-bold text-slate-900 bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 border border-slate-300 dark:border-slate-600 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <LogIn className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>Sign In</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveView('register')}
                    className="h-9 px-3.5 bg-slate-900 hover:bg-slate-800 dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white text-xs font-bold rounded-lg shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Register</span>
                  </button>
                </div>
              )}

              {/* Mobile Menu Hamburger Button */}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                aria-label="Toggle Mobile Menu"
                aria-expanded={isMobileMenuOpen}
                className="lg:hidden h-9 w-9 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-100 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Responsive Mobile Menu Drawer */}
          {isMobileMenuOpen && (
            <div className="lg:hidden py-4 border-t border-slate-200 space-y-2 modal-transition no-print">
              <div className="glass-text-container rounded-xl p-3 space-y-1.5">
                {isStrictAdmin && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleMobileNav('dashboard')}
                      className="w-full px-3 py-2 rounded-lg flex items-center gap-2 text-xs font-bold text-slate-900 hover:bg-slate-100 text-left cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4 text-emerald-700" />
                      <span>Admin Control Center</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMobileNav('database')}
                      className="w-full px-3 py-2 rounded-lg flex items-center gap-2 text-xs font-bold text-slate-800 hover:bg-slate-100 text-left cursor-pointer"
                    >
                      <Database className="w-4 h-4 text-emerald-700" />
                      <span>Cloud Database</span>
                    </button>
                  </>
                )}

                {user?.role === 'hospital' && (
                  <button
                    type="button"
                    onClick={() => handleMobileNav('dashboard')}
                    className="w-full px-3 py-2 rounded-lg flex items-center gap-2 text-xs font-bold text-amber-900 hover:bg-amber-50 text-left cursor-pointer"
                  >
                    <Building2 className="w-4 h-4 text-amber-700" />
                    <span>Hospital Management</span>
                  </button>
                )}

                {user?.role === 'doctor' && (
                  <button
                    type="button"
                    onClick={() => handleMobileNav('dashboard')}
                    className="w-full px-3 py-2 rounded-lg flex items-center gap-2 text-xs font-bold text-slate-900 hover:bg-slate-100 text-left cursor-pointer"
                  >
                    <Stethoscope className="w-4 h-4 text-emerald-700" />
                    <span>Doctor Portal</span>
                  </button>
                )}

                {user && user.role === 'patient' && (
                  <button
                    type="button"
                    onClick={() => handleMobileNav('dashboard')}
                    className="w-full px-3 py-2 rounded-lg flex items-center gap-2 text-xs font-bold text-emerald-900 hover:bg-emerald-50 text-left cursor-pointer"
                  >
                    <Activity className="w-4 h-4 text-emerald-600" />
                    <span>Patient Care</span>
                  </button>
                )}

                {canUsePasskey && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setIsPasskeyModalOpen(true);
                    }}
                    className="w-full px-3 py-2 rounded-lg flex items-center gap-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50 text-left cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4 text-emerald-700" />
                    <span>Manage Personal Passkey</span>
                  </button>
                )}

                {user && user.role !== 'hospital' && (
                  <button
                    type="button"
                    onClick={() => handleMobileNav('driver')}
                    className="w-full px-3 py-2 rounded-lg flex items-center gap-2 text-xs font-bold text-slate-800 hover:bg-slate-100 text-left cursor-pointer"
                  >
                    <Car className="w-4 h-4 text-sky-700" />
                    <span>Driver Safety Telemetry</span>
                  </button>
                )}

                {!user && (
                  <>
                    <div className="grid grid-cols-2 gap-2 pb-2 mb-1 border-b border-slate-200 md:hidden">
                      <button
                        type="button"
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          onOpenAuth('login');
                        }}
                        className="px-3 py-2.5 rounded-lg flex items-center justify-center gap-1.5 text-xs font-bold text-slate-900 bg-white hover:bg-slate-100 border border-slate-300 cursor-pointer"
                      >
                        <LogIn className="w-4 h-4 text-emerald-700" />
                        <span>Sign In</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMobileNav('register')}
                        className="px-3 py-2.5 rounded-lg flex items-center justify-center gap-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 cursor-pointer"
                      >
                        <UserPlus className="w-4 h-4" />
                        <span>Register</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleMobileNav('landing')}
                      className="w-full px-3 py-2 rounded-lg flex items-center gap-2 text-xs font-bold text-slate-800 hover:bg-slate-100 text-left cursor-pointer"
                    >
                      <HeartPulse className="w-4 h-4 text-emerald-700" />
                      <span>Home</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMobileNav('register')}
                      className="w-full px-3 py-2 rounded-lg flex items-center gap-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50 text-left cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4 text-emerald-700" />
                      <span>Register Profile</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => handleMobileNav('about')}
                  className="w-full px-3 py-2 rounded-lg flex items-center gap-2 text-xs font-bold text-slate-800 hover:bg-slate-100 text-left cursor-pointer"
                >
                  <Info className="w-4 h-4 text-emerald-700" />
                  <span>About Our Organization</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleMobileNav('privacy')}
                  className="w-full px-3 py-2 rounded-lg flex items-center gap-2 text-xs font-bold text-slate-700 hover:bg-slate-100 text-left cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-slate-600" />
                  <span>Privacy Policy</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleMobileNav('terms')}
                  className="w-full px-3 py-2 rounded-lg flex items-center gap-2 text-xs font-bold text-slate-700 hover:bg-slate-100 text-left cursor-pointer"
                >
                  <Scale className="w-4 h-4 text-slate-600" />
                  <span>Terms & Conditions</span>
                </button>

                <button
                  type="button"
                  onClick={scrollToFaq}
                  className="w-full px-3 py-2 rounded-lg flex items-center gap-2 text-xs font-bold text-slate-700 hover:bg-slate-100 text-left cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4 text-emerald-700" />
                  <span>Frequently Asked Questions (FAQ)</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Personal Passkey Modal (Strictly for Doctors and Patients) */}
      <PasskeyManagerModal
        isOpen={isPasskeyModalOpen}
        onClose={() => setIsPasskeyModalOpen(false)}
        user={user}
      />

      {/* Sign Out Confirmation Modal */}
      <ConfirmationModal
        isOpen={isLogoutConfirmOpen}
        title="Confirm Sign Out"
        message="Are you sure you want to sign out of your active clinical session? You can sign back in anytime."
        confirmLabel="Yes, Sign Out"
        cancelLabel="Stay Signed In"
        variant="danger"
        onCancel={() => setIsLogoutConfirmOpen(false)}
        onConfirm={() => {
          setIsLogoutConfirmOpen(false);
          logout();
        }}
      />
    </>
  );
};
