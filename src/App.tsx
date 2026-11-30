import React, { useState, useEffect, Suspense, lazy, useCallback } from 'react';
import { AuthProvider, useAuth, isAuthorizedAdminEmail } from './context/AuthContext';
import { Header } from './components/common/Header';
import { AuthModal } from './components/auth/AuthModal';
import { ProfileModal } from './components/profile/ProfileModal';
import { LandingPageView } from './components/landing/LandingPageView';
import { SignInWelcomeAnimation } from './components/common/SignInWelcomeAnimation';
import {
  PrivacyPolicyPage,
  TermsAndConditionsPage,
  AboutOrganizationPage,
} from './components/common/LegalAndSecurityPages';
import {
  SEOHeadManager,
  BreadcrumbNav,
  NotFound404Page,
  slugToView,
  viewToSlug,
} from './components/common/SeoAndRouting';
import {
  useDarkMode,
  useUtmTracking,
  SkipToContentLink,
  ScrollProgressBar,
  SiteSearchModal,
  ExpandableFaqSection,
  SimpleCookieBanner,
  BackToTopButton,
  FloatingContactWidget,
  LastUpdatedAndUtmBar,
} from './components/common/WebsiteEnhancements';
import { HeartPulse } from 'lucide-react';

// Code-split heavy role dashboards and registration modules to shrink initial JS bundles
const PatientDashboard = lazy(() =>
  import('./components/patient/PatientDashboard').then((m) => ({ default: m.PatientDashboard }))
);
const DoctorDashboard = lazy(() =>
  import('./components/doctor/DoctorDashboard').then((m) => ({ default: m.DoctorDashboard }))
);
const HospitalDashboard = lazy(() =>
  import('./components/hospital/HospitalDashboard').then((m) => ({ default: m.HospitalDashboard }))
);
const AdminDashboard = lazy(() =>
  import('./components/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const DatabaseManagementView = lazy(() =>
  import('./components/admin/DatabaseManagementView').then((m) => ({
    default: m.DatabaseManagementView,
  }))
);
const DriverSafetyView = lazy(() =>
  import('./components/driver/DriverSafetyView').then((m) => ({ default: m.DriverSafetyView }))
);
const RegistrationPageView = lazy(() =>
  import('./components/registration/RegistrationPageView').then((m) => ({
    default: m.RegistrationPageView,
  }))
);

const RouteLoadingFallback: React.FC = () => (
  <div className="glass-card rounded-xl p-8 flex flex-col items-center justify-center gap-3 min-h-[240px]">
    <div className="p-2.5 bg-teal-700 text-white rounded-lg shadow-xs">
      <HeartPulse className="w-6 h-6 animate-pulse" />
    </div>
    <p className="text-xs font-bold text-slate-700 tracking-wider uppercase font-mono">
      Loading Clinical Module...
    </p>
    <div className="w-40 h-2 rounded loading-shimmer" />
  </div>
);

const MainAppContent: React.FC = () => {
  const {
    user,
    isLoading,
    logout,
    signInAnimationUser,
    dismissSignInAnimation,
  } = useAuth();

  const { isDark, toggleDarkMode } = useDarkMode();
  const { utmData } = useUtmTracking();

  // Initialize activeView from clean URL slug (default cleanly to 'landing' on root path)
  const [activeView, setActiveViewState] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const pathname = window.location.pathname;
      if (pathname && pathname !== '/' && pathname !== '/index.html') {
        return slugToView(pathname);
      }
      return 'landing';
    }
    return 'landing';
  });

  const navigateToView = useCallback((nextView: string) => {
    const normalized = nextView === 'security' ? 'about' : nextView;
    setActiveViewState(normalized);
    if (typeof window !== 'undefined') {
      localStorage.setItem('smarthealth_active_view', normalized);
      const targetSlug = viewToSlug(normalized);
      if (window.location.pathname !== targetSlug) {
        try {
          window.history.pushState({ view: normalized }, '', targetSlug);
        } catch {
          // Ignore pushState restrictions in sandboxed iframes if any
        }
      }
    }
  }, []);

  // Sync browser Back / Forward buttons with activeView
  useEffect(() => {
    const handlePopState = () => {
      const next = slugToView(window.location.pathname);
      setActiveViewState(next);
      localStorage.setItem('smarthealth_active_view', next);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Ensure initial URL bar reflects clean slug
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const targetSlug = viewToSlug(activeView);
      if (window.location.pathname !== targetSlug && activeView !== 'not-found') {
        try {
          window.history.replaceState({ view: activeView }, '', targetSlug);
        } catch {
          // Ignore replaceState restrictions in sandboxed iframes
        }
      }
    }
  }, [activeView]);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [cookieBannerKey, setCookieBannerKey] = useState(0);

  // Global keyboard shortcut Cmd/Ctrl + K to open Site Search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const [authModalState, setAuthModalState] = useState<{
    isOpen: boolean;
    mode: 'login' | 'register';
  }>({
    isOpen: false,
    mode: 'login',
  });

  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [googlePrefill, setGooglePrefill] = useState<{ email: string; name: string } | null>(null);

  // Automatically navigate on authentication state change while preserving legal/about/404 views
  useEffect(() => {
    const isPublicSubpage =
      activeView === 'privacy' ||
      activeView === 'terms' ||
      activeView === 'about' ||
      activeView === 'security' ||
      activeView === 'not-found';
    if (user) {
      closeAuth();
      if (activeView === 'register' || activeView === 'landing') {
        navigateToView('dashboard');
      }
    } else {
      if (activeView !== 'register' && !isPublicSubpage) {
        navigateToView('landing');
      }
    }
  }, [user]);

  const openAuth = (mode: 'login' | 'register') => {
    setAuthModalState({ isOpen: true, mode });
  };

  const closeAuth = () => {
    setAuthModalState((prev) => ({ ...prev, isOpen: false }));
  };

  const isStrictAdmin = !!(user && user.role === 'admin' && isAuthorizedAdminEmail(user.email));

  if (isLoading) {
    return (
      <div className="min-h-screen glass-universe flex items-center justify-center p-4">
        <SEOHeadManager activeView={activeView} />
        <div className="glass-card rounded-xl px-8 py-7 flex flex-col items-center gap-3">
          <div className="p-3 bg-teal-700 text-white rounded-lg shadow-md">
            <HeartPulse className="w-8 h-8 animate-pulse" />
          </div>
          <p className="text-xs font-bold text-slate-700 tracking-wider uppercase font-mono">
            Loading Smart Health Ecosystem...
          </p>
          <div className="w-48 h-2 rounded loading-shimmer" />
        </div>
      </div>
    );
  }

  return (
    <div className="glass-universe min-h-screen relative flex flex-col text-slate-800 antialiased selection:bg-teal-600 selection:text-white overflow-x-hidden">
      {/* Dynamic Page Title, Meta Description, Canonical Tag & Schema.org JSON-LD */}
      <SEOHeadManager
        activeView={activeView}
        userRole={user?.role}
        userName={user?.name}
      />

      {/* Accessible Skip to Main Content Link */}
      <SkipToContentLink />

      {/* Top Reading / Scroll Progress Bar */}
      <ScrollProgressBar />

      {/* Clean Clinical Ambient Light Pools */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden no-print">
        <div className="absolute -top-28 -left-24 w-[32rem] h-[32rem] rounded-full bg-sky-400/15 blur-3xl" />
        <div className="absolute top-1/4 -right-28 w-[34rem] h-[34rem] rounded-full bg-teal-400/15 blur-3xl" />
        <div className="absolute -bottom-32 left-1/4 w-[32rem] h-[32rem] rounded-full bg-cyan-400/15 blur-3xl" />
      </div>

      {/* Role-Specific Sign-In Welcome Animation (Disabled for patients per user requirement) */}
      {signInAnimationUser && signInAnimationUser.role !== 'patient' && (
        <SignInWelcomeAnimation
          user={signInAnimationUser}
          onComplete={dismissSignInAnimation}
        />
      )}

      {/* Sticky Top Glass Header */}
      <Header
        onOpenAuth={openAuth}
        activeView={activeView}
        setActiveView={navigateToView}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onOpenGoogleChange={() => {
          logout();
          openAuth('login');
        }}
        isDark={isDark}
        onToggleDark={toggleDarkMode}
        onOpenSearch={() => setIsSearchOpen(true)}
      />

      {/* Main Content Container */}
      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 focus:outline-none"
      >
        {/* Semantic Breadcrumbs & Internal Links Strip */}
        <BreadcrumbNav
          activeView={activeView}
          onNavigate={navigateToView}
          isAuthenticated={!!user}
        />

        <div
          key={`${activeView}-${user?.id || 'guest'}-${user?.role || 'none'}`}
          className={user?.role === 'patient' ? '' : 'page-transition'}
        >
          <Suspense fallback={<RouteLoadingFallback />}>
            {activeView === 'not-found' ? (
              <NotFound404Page
                onNavigate={navigateToView}
                onOpenSearch={() => setIsSearchOpen(true)}
                isAuthenticated={!!user}
              />
            ) : activeView === 'privacy' ? (
              <PrivacyPolicyPage onBack={() => navigateToView(user ? 'dashboard' : 'landing')} />
            ) : activeView === 'terms' ? (
              <TermsAndConditionsPage onBack={() => navigateToView(user ? 'dashboard' : 'landing')} />
            ) : activeView === 'about' || activeView === 'security' ? (
              <AboutOrganizationPage
                onBack={() => navigateToView(user ? 'dashboard' : 'landing')}
              />
            ) : !user ? (
              activeView === 'register' ? (
                <RegistrationPageView
                  onOpenSignIn={() => openAuth('login')}
                  initialGoogleAccount={googlePrefill}
                  onRegistrationComplete={() => {
                    closeAuth();
                    setGooglePrefill(null);
                    navigateToView('dashboard');
                  }}
                />
              ) : (
                <LandingPageView
                  onOpenSignIn={() => openAuth('login')}
                  onOpenRegister={() => navigateToView('register')}
                  onNavigate={navigateToView}
                />
              )
            ) : activeView === 'driver' ? (
              <DriverSafetyView />
            ) : activeView === 'database' && isStrictAdmin ? (
              <DatabaseManagementView />
            ) : (
              <>
                {isStrictAdmin && (
                  <AdminDashboard onNavigateToDatabase={() => navigateToView('database')} />
                )}
                {user.role === 'hospital' && <HospitalDashboard />}
                {user.role === 'doctor' && <DoctorDashboard />}
                {(user.role === 'patient' || (user.role === 'admin' && !isStrictAdmin)) && (
                  <PatientDashboard />
                )}
              </>
            )}
          </Suspense>
        </div>
      </main>

      {/* Expandable FAQ Accordion Section on Landing Page (Admin has embedded FAQ manager in AdminDashboard) */}
      {activeView === 'landing' && (
        <ExpandableFaqSection
          isStrictAdmin={isStrictAdmin}
          adminEmail={user?.email || ''}
        />
      )}

      {/* Glass Footer with Internal Links, Sitemap/Robots/LLMs, Privacy Policy & Terms */}
      <footer className="relative z-10 bg-white/85 backdrop-blur-xl border-t border-slate-300/80 mt-8 py-6 text-xs text-slate-700 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-teal-700 text-white rounded-md shadow-2xs">
                <HeartPulse className="w-4 h-4" />
              </div>
              <a
                href={user ? '/dashboard' : '/'}
                onClick={(e) => {
                  e.preventDefault();
                  navigateToView(user ? 'dashboard' : 'landing');
                }}
                className="font-bold text-slate-900 hover:text-teal-800 transition-colors"
              >
                Smart Health Management &amp; Accident Prevention System
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 text-[11px]">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToView(user ? 'dashboard' : 'landing');
                }}
                className="hover:text-teal-800 hover:underline font-semibold"
              >
                IoT Healthcare Kits
              </a>
              <span aria-hidden="true">|</span>
              <a
                href="/register"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToView('register');
                }}
                className="hover:text-teal-800 hover:underline font-semibold"
              >
                NMC Verified Clinical Network
              </a>
              <span aria-hidden="true">|</span>
              <a
                href="/about-us"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToView('about');
                }}
                className="hover:text-teal-800 hover:underline font-semibold"
              >
                24x7 Trauma &amp; Accident Prevention
              </a>
              <span aria-hidden="true">|</span>
              <span className="text-rose-700 font-bold">24x7 ER Hotline: 1-800-555-9111</span>
            </div>
          </div>

          <LastUpdatedAndUtmBar
            utmData={utmData}
            onNavigate={navigateToView}
            onResetCookies={() => {
              localStorage.removeItem('smarthealth_cookie_consent');
              setCookieBannerKey((k) => k + 1);
            }}
          />
        </div>
      </footer>

      {/* Global Site Search Modal */}
      <SiteSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onNavigate={(view) => navigateToView(view)}
        onOpenAuth={openAuth}
        onOpenContact={() => setIsContactOpen(true)}
        isStrictAdmin={isStrictAdmin}
      />

      {/* Simple Cookie Consent Banner */}
      <SimpleCookieBanner key={cookieBannerKey} />

      {/* Back to Top Floating Button */}
      <BackToTopButton />

      {/* Floating Contact Button & Support Modal */}
      <FloatingContactWidget
        isOpen={isContactOpen}
        onOpen={() => setIsContactOpen(true)}
        onClose={() => setIsContactOpen(false)}
        utmData={utmData}
      />

      {/* Authentication Modal */}
      <AuthModal
        isOpen={authModalState.isOpen}
        onClose={closeAuth}
        initialMode={authModalState.mode}
        onOpenRegisterPage={(prefillEmail?: string, prefillName?: string) => {
          closeAuth();
          if (prefillEmail) {
            setGooglePrefill({ email: prefillEmail, name: prefillName || '' });
          }
          navigateToView('register');
        }}
      />

      {/* User Profile & Medical Details Modal */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        onOpenGoogleChange={() => {
          setIsProfileModalOpen(false);
          logout();
          openAuth('login');
        }}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}
