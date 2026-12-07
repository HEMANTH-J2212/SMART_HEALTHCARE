import React, { useEffect } from 'react';
import {
  Home,
  ChevronRight,
  Compass,
  Search,
  ArrowLeft,
  PhoneCall,
  FileText,
  Scale,
  Building2,
  UserPlus,
  Car,
  LayoutDashboard,
  Globe,
} from 'lucide-react';

export const PRIMARY_CUSTOM_DOMAIN = 'https://shm-systems.org';

export interface RouteSeoMetadata {
  view: string;
  slug: string;
  title: string;
  description: string;
  breadcrumbLabel: string;
  parentView?: string;
  parentLabel?: string;
}

export const ROUTE_SEO_MAP: Record<string, RouteSeoMetadata> = {
  landing: {
    view: 'landing',
    slug: '/',
    title: 'Smart Health Management & Accident Prevention Ecosystem',
    description:
      'Clinical healthcare organization and road accident prevention network connecting patients, NMC-registered doctors, and accredited hospitals with 24x7 IoT vital telemetry.',
    breadcrumbLabel: 'Home & Clinical Overview',
  },
  register: {
    view: 'register',
    slug: '/register',
    title: 'Clinical Registration Portal | Smart Health Network',
    description:
      'Register as a verified Patient, NMC-licensed Doctor, or Accredited Hospital to access continuous IoT vital monitoring, OPD consultations, and trauma dispatch.',
    breadcrumbLabel: 'Clinical Registration',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  about: {
    view: 'about',
    slug: '/about-us',
    title: 'About Our Organization & Governance | Smart Health',
    description:
      'Explore our healthcare organization mission, accredited clinical network, 24x7 emergency trauma dispatch architecture, and patient data security governance.',
    breadcrumbLabel: 'About Us',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  privacy: {
    view: 'privacy',
    slug: '/privacy-policy',
    title: 'Patient & Provider Privacy Policy | Smart Health',
    description:
      'Read our statutory healthcare privacy policy covering Protected Health Information (PHI), AES-256 encryption, DISHA/ABDM compliance, and patient data rights.',
    breadcrumbLabel: 'Privacy Policy',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  terms: {
    view: 'terms',
    slug: '/terms-and-conditions',
    title: 'Clinical Terms & Conditions | Smart Health Network',
    description:
      'Review the governing terms and conditions for telemedicine consultations, NMC physician licensing, hospital bed reporting, and emergency SOS dispatch.',
    breadcrumbLabel: 'Terms & Conditions',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  driver: {
    view: 'driver',
    slug: '/driver-safety',
    title: 'Driver Safety & Collision Telemetry | Smart Health',
    description:
      'Real-time in-vehicle driver fatigue detection, steering grip heart-rate telemetry, alcohol interlock monitoring, and automated road accident SOS dispatch.',
    breadcrumbLabel: 'Driver Safety Telemetry',
    parentView: 'dashboard',
    parentLabel: 'Clinical Portal',
  },
  dashboard: {
    view: 'dashboard',
    slug: '/dashboard',
    title: 'Clinical Care & Telemetry Portal | Smart Health',
    description:
      'Authenticated clinical portal for real-time wearable biometric monitoring, OPD and video consultations, digital prescriptions, and hospital bed management.',
    breadcrumbLabel: 'Clinical Portal',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  database: {
    view: 'database',
    slug: '/database-directory',
    title: 'Cloud Database & Directory Explorer | Smart Health',
    description:
      'Administrative directory explorer for inspecting paginated hospital, physician, patient, appointment, prescription, and emergency alert records.',
    breadcrumbLabel: 'Cloud Database Directory',
    parentView: 'dashboard',
    parentLabel: 'Admin Control Center',
  },
  careers: {
    view: 'careers',
    slug: '/careers',
    title: 'Careers at Smart Health | Clinical & Engineering Roles',
    description:
      'Explore open careers in telemedicine, clinical pharmacy, embedded IoT vital telemetry engineering, diagnostics, and 24x7 emergency trauma dispatch.',
    breadcrumbLabel: 'Careers',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  blog: {
    view: 'blog',
    slug: '/blog',
    title: 'Clinical Health Blog & Preventive Care Guides | Smart Health',
    description:
      'Read physician-reviewed articles on hypertension monitoring, medication salt safety, preventive lab markers, and highway fatigue prevention.',
    breadcrumbLabel: 'Health Blog',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  'partner-with-us': {
    view: 'partner-with-us',
    slug: '/partner-with-us',
    title: 'Partner with Smart Health | Hospitals, Labs & Doctors',
    description:
      'Onboard your accredited hospital, NABL diagnostic lab, or NMC medical practice onto the Smart Health clinical network.',
    breadcrumbLabel: 'Partner with Smart Health',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  'sell-with-us': {
    view: 'sell-with-us',
    slug: '/sell-with-us',
    title: 'Sell at Smart Health | Licensed Pharmacies & Device Vendors',
    description:
      'Partner as a licensed pharmacy store or CDSCO-compliant medical device vendor to fulfill verified patient orders nationwide.',
    breadcrumbLabel: 'Sell at Smart Health',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  'order-medicine': {
    view: 'order-medicine',
    slug: '/order-medicine',
    title: 'Order Verified Medicines Online | Smart Health Pharmacy',
    description:
      'Order prescription and OTC medicines with registered pharmacist screening, batch traceability, and doorstep delivery.',
    breadcrumbLabel: 'Order Medicine',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  'healthcare-products': {
    view: 'healthcare-products',
    slug: '/healthcare-products',
    title: 'Healthcare Products & IoT Telemetry Kits | Smart Health',
    description:
      'Browse wearable vital sign monitors, Driver VitalGuard safety pods, digital BP monitors, pulse oximeters, and home medical equipment.',
    breadcrumbLabel: 'Healthcare Products',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  'lab-tests': {
    view: 'lab-tests',
    slug: '/lab-tests',
    title: 'NABL Lab Tests & Home Sample Collection | Smart Health',
    description:
      'Book full-body preventive checkups, HbA1c, lipid profiles, thyroid tests, and vitamin panels with certified doorstep sample collection.',
    breadcrumbLabel: 'Lab Tests',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  'collection-centres': {
    view: 'collection-centres',
    slug: '/collection-centres',
    title: 'Find Nearest Diagnostic Collection Centre | Smart Health',
    description:
      'Locate NABL-accredited sample collection hubs by city or PIN code and view opening hours and home pickup availability.',
    breadcrumbLabel: 'Collection Centres',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  'browse-medicines': {
    view: 'browse-medicines',
    slug: '/medicines',
    title: 'Browse All Medicines (A–Z Directory) | Smart Health',
    description:
      'Explore our alphabetical directory of verified medicines, active salt compositions, pack sizes, and prescription classifications.',
    breadcrumbLabel: 'Browse All Medicines',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  'browse-molecules': {
    view: 'browse-molecules',
    slug: '/molecules',
    title: 'Browse All Molecules & Active Salts | Smart Health',
    description:
      'Physician-reviewed index of common pharmacological molecules, therapeutic classes, primary indications, and safety cautions.',
    breadcrumbLabel: 'Browse All Molecules',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  'browse-cities': {
    view: 'browse-cities',
    slug: '/cities',
    title: 'Cities Served by Smart Health Network | Nationwide Coverage',
    description:
      'Check participating partner hospitals, NABL diagnostic labs, same-day medicine delivery, and 24x7 trauma coverage across Indian cities.',
    breadcrumbLabel: 'Browse All Cities',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  'browse-stores': {
    view: 'browse-stores',
    slug: '/stores',
    title: 'Browse Verified Pharmacy Stores & Partner Hospitals | Smart Health',
    description:
      'Search our directory of State Drug Control licensed pharmacies and NABH-accredited partner hospitals.',
    breadcrumbLabel: 'Stores & Hospitals',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  faqs: {
    view: 'faqs',
    slug: '/faqs',
    title: 'Frequently Asked Questions (FAQs) | Smart Health',
    description:
      'Get answers on OPD consultations, 24x7 Emergency SOS dispatch, wearable IoT telemetry kits, and clinical registration.',
    breadcrumbLabel: 'FAQs',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  'editorial-policy': {
    view: 'editorial-policy',
    slug: '/editorial-policy',
    title: 'Editorial & Medical Review Policy | Smart Health',
    description:
      'Learn how NMC-registered doctors and clinical pharmacists research, peer-review, and update health content on Smart Health.',
    breadcrumbLabel: 'Editorial Policy',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  'vulnerability-disclosure': {
    view: 'vulnerability-disclosure',
    slug: '/vulnerability-disclosure',
    title: 'Vulnerability Disclosure Policy | Smart Health Security',
    description:
      'Responsible security disclosure guidelines, safe harbor scope, response timelines, and confidential report submission.',
    breadcrumbLabel: 'Vulnerability Disclosure Policy',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  'dark-pattern-declaration': {
    view: 'dark-pattern-declaration',
    slug: '/dark-pattern-declaration',
    title: 'Declaration on Prevention of Dark Patterns | Smart Health',
    description:
      'Our formal compliance declaration ensuring transparent pricing, explicit consent, and zero deceptive UI practices.',
    breadcrumbLabel: 'Declaration on Dark Pattern',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  'customer-support-policy': {
    view: 'customer-support-policy',
    slug: '/customer-support-policy',
    title: 'Customer Support & Grievance Policy | Smart Health',
    description:
      '24x7 emergency hotline, care support response SLAs, and statutory grievance redressal officer details.',
    breadcrumbLabel: 'Customer Support Policy',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  'return-policy': {
    view: 'return-policy',
    slug: '/return-policy',
    title: 'Return, Replacement & Refund Policy | Smart Health',
    description:
      'Review return eligibility windows for medicines, cold-chain exclusions, IoT health kit replacements, and refund timelines.',
    breadcrumbLabel: 'Return Policy',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  'smart-care-policy': {
    view: 'smart-care-policy',
    slug: '/smart-care-policy',
    title: 'Smart Health Care Plus & Pricing Policy | Smart Health',
    description:
      'Terms governing Smart Health Care Plus benefits, statutory MRP pricing compliance, and consent-based renewals.',
    breadcrumbLabel: 'Smart Health Care Policy',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  'community-channels': {
    view: 'community-channels',
    slug: '/community-channels',
    title: 'Follow Smart Health | Official Social & Awareness Channels',
    description:
      'Connect with Smart Health on Instagram, Facebook, YouTube, and Twitter for physician Q&A and preventive health campaigns.',
    breadcrumbLabel: 'Follow Us & Community',
    parentView: 'landing',
    parentLabel: 'Home',
  },
  'not-found': {
    view: 'not-found',
    slug: '/404',
    title: '404 Page Not Found | Smart Health Clinical Network',
    description:
      'The requested clinical page or directory URL could not be located. Use our verified navigation links or site search to return to Smart Health.',
    breadcrumbLabel: '404 Not Found',
    parentView: 'landing',
    parentLabel: 'Home',
  },
};

export function viewToSlug(view: string): string {
  if (view === 'security') return '/about-us';
  return ROUTE_SEO_MAP[view]?.slug || '/404';
}

export function slugToView(pathname: string): string {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  switch (clean.toLowerCase()) {
    case '/':
    case '/index.html':
    case '/home':
      return 'landing';
    case '/register':
    case '/signup':
      return 'register';
    case '/about-us':
    case '/about':
    case '/security':
      return 'about';
    case '/privacy-policy':
    case '/privacy':
      return 'privacy';
    case '/terms-and-conditions':
    case '/terms':
      return 'terms';
    case '/driver-safety':
    case '/driver':
      return 'driver';
    case '/dashboard':
    case '/portal':
      return 'dashboard';
    case '/database-directory':
    case '/database':
      return 'database';
    case '/careers':
      return 'careers';
    case '/blog':
      return 'blog';
    case '/partner-with-us':
      return 'partner-with-us';
    case '/sell-with-us':
      return 'sell-with-us';
    case '/order-medicine':
      return 'order-medicine';
    case '/healthcare-products':
      return 'healthcare-products';
    case '/lab-tests':
      return 'lab-tests';
    case '/collection-centres':
      return 'collection-centres';
    case '/medicines':
      return 'browse-medicines';
    case '/molecules':
      return 'browse-molecules';
    case '/cities':
      return 'browse-cities';
    case '/stores':
      return 'browse-stores';
    case '/faqs':
      return 'faqs';
    case '/editorial-policy':
      return 'editorial-policy';
    case '/vulnerability-disclosure':
      return 'vulnerability-disclosure';
    case '/dark-pattern-declaration':
      return 'dark-pattern-declaration';
    case '/customer-support-policy':
      return 'customer-support-policy';
    case '/return-policy':
      return 'return-policy';
    case '/smart-care-policy':
      return 'smart-care-policy';
    case '/community-channels':
      return 'community-channels';
    case '/404':
    case '/not-found':
      return 'not-found';
    default:
      return 'not-found';
  }
}

export function getEffectiveDomain(): string {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('smarthealth_custom_domain');
    if (saved && saved.trim()) {
      const clean = saved.trim().replace(/^https?:\/\//, '').replace(/\/+$/, '');
      return `https://${clean}`;
    }
  }
  return PRIMARY_CUSTOM_DOMAIN;
}

/* ============================================================================
   DYNAMIC SEO HEAD & SCHEMA.ORG STRUCTURED DATA MANAGER
   ============================================================================ */
export const SEOHeadManager: React.FC<{
  activeView: string;
  userRole?: string;
  userName?: string;
}> = ({ activeView, userRole, userName }) => {
  useEffect(() => {
    const normalizedView = activeView === 'security' ? 'about' : activeView;
    const meta = ROUTE_SEO_MAP[normalizedView] || ROUTE_SEO_MAP['not-found'];
    const baseDomain = getEffectiveDomain();
    const canonicalUrl = `${baseDomain}${meta.slug === '/' ? '/' : meta.slug}`;
    const socialImageUrl = `${baseDomain}/og-social-card.svg`;

    let pageTitle = meta.title;
    let pageDescription = meta.description;

    if (normalizedView === 'dashboard' && userRole) {
      if (userRole === 'admin') {
        pageTitle = 'Master Admin Control Center | Smart Health Network';
        pageDescription =
          'Centralized healthcare organization administration for verifying hospitals, auditing NMC doctors, managing patients, and monitoring emergency dispatch.';
      } else if (userRole === 'hospital') {
        pageTitle = `${userName ? `${userName} — ` : ''}Hospital Command Center | Smart Health`;
        pageDescription =
          'Accredited hospital management portal for live ICU and general bed allocation, physician credential approval, OPD scheduling, and trauma response.';
      } else if (userRole === 'doctor') {
        pageTitle = `${userName ? `${userName} — ` : ''}Physician Clinical Workspace | Smart Health`;
        pageDescription =
          'Registered physician clinical workspace for reviewing patient IoT vital telemetry, conducting video OPD consultations, and issuing digital prescriptions.';
      } else if (userRole === 'patient') {
        pageTitle = `${userName ? `${userName} — ` : ''}Patient Health & Telemetry Portal | Smart Health`;
        pageDescription =
          'Personal patient health portal for streaming wearable Heart Rate, SpO2, and Blood Pressure telemetry, booking OPD visits, and triggering 24x7 SOS alerts.';
      }
    }

    // 1. Update Document Title (Never contains Vite or React)
    document.title = pageTitle;

    // 2. Update Meta Description
    let descEl = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
    if (!descEl) {
      descEl = document.createElement('meta');
      descEl.name = 'description';
      document.head.appendChild(descEl);
    }
    descEl.content = pageDescription;

    // 3. Update Canonical Tag
    let canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.rel = 'canonical';
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.href = canonicalUrl;

    // 4. Update OpenGraph & Twitter Social Cards
    const setMetaProp = (attr: 'property' | 'name', key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.content = content;
    };

    setMetaProp('property', 'og:title', pageTitle);
    setMetaProp('property', 'og:description', pageDescription);
    setMetaProp('property', 'og:url', canonicalUrl);
    setMetaProp('property', 'og:image', socialImageUrl);
    setMetaProp(
      'property',
      'og:image:alt',
      `${pageTitle} — Smart Health Management & Accident Prevention Ecosystem`
    );

    setMetaProp('name', 'twitter:title', pageTitle);
    setMetaProp('name', 'twitter:description', pageDescription);
    setMetaProp('name', 'twitter:image', socialImageUrl);
    setMetaProp(
      'name',
      'twitter:image:alt',
      `${pageTitle} — Smart Health Management & Accident Prevention Ecosystem`
    );

    // 5. Update Dynamic Schema.org JSON-LD (MedicalOrganization + LocalBusiness + BreadcrumbList + WebPage)
    const breadcrumbItems = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${baseDomain}/`,
      },
    ];
    if (meta.slug !== '/') {
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: 2,
        name: meta.breadcrumbLabel,
        item: canonicalUrl,
      });
    }

    const structuredData = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': ['MedicalOrganization', 'LocalBusiness', 'EmergencyService'],
          '@id': `${baseDomain}/#organization`,
          name: 'Smart Health Management & Accident Prevention Ecosystem',
          alternateName: 'SHM Clinical Network',
          url: `${baseDomain}/`,
          logo: `${baseDomain}/favicon.svg`,
          image: socialImageUrl,
          description: pageDescription,
          telephone: '+1-800-555-9111',
          email: 'aivirtualcare@gmail.com',
          priceRange: '₹₹',
          currenciesAccepted: 'INR, USD',
          paymentAccepted:
            'UPI, Credit Card, Debit Card, Cashless Insurance TPA, Ayushman Bharat PM-JAY',
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Jubilee Hills Medical Enclave, Road No. 36',
            addressLocality: 'Hyderabad',
            addressRegion: 'Telangana',
            postalCode: '500033',
            addressCountry: 'IN',
          },
          geo: {
            '@type': 'GeoCoordinates',
            latitude: 17.4326,
            longitude: 78.4071,
          },
          openingHoursSpecification: [
            {
              '@type': 'OpeningHoursSpecification',
              dayOfWeek: [
                'Monday',
                'Tuesday',
                'Wednesday',
                'Thursday',
                'Friday',
                'Saturday',
                'Sunday',
              ],
              opens: '00:00',
              closes: '23:59',
            },
          ],
          medicalSpecialty: [
            'Cardiovascular',
            'Emergency',
            'Neurology',
            'Pulmonary',
            'PrimaryCare',
          ],
        },
        {
          '@type': 'WebSite',
          '@id': `${baseDomain}/#website`,
          url: `${baseDomain}/`,
          name: 'Smart Health Management & Accident Prevention Ecosystem',
          publisher: {
            '@id': `${baseDomain}/#organization`,
          },
        },
        {
          '@type': 'WebPage',
          '@id': `${canonicalUrl}#webpage`,
          url: canonicalUrl,
          name: pageTitle,
          description: pageDescription,
          isPartOf: {
            '@id': `${baseDomain}/#website`,
          },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${canonicalUrl}#breadcrumb`,
          itemListElement: breadcrumbItems,
        },
      ],
    };

    let scriptEl = document.getElementById('schema-jsonld') as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = 'schema-jsonld';
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(structuredData);
  }, [activeView, userRole, userName]);

  return null;
};

/* ============================================================================
   SEMANTIC BREADCRUMB BAR & INTERNAL LINKING STRIP
   ============================================================================ */
export const BreadcrumbNav: React.FC<{
  activeView: string;
  onNavigate: (view: string) => void;
  isAuthenticated: boolean;
}> = ({ activeView, onNavigate, isAuthenticated }) => {
  const normalizedView = activeView === 'security' ? 'about' : activeView;
  const meta = ROUTE_SEO_MAP[normalizedView] || ROUTE_SEO_MAP['not-found'];
  const baseDomain = getEffectiveDomain().replace(/^https?:\/\//, '');

  const internalLinks = isAuthenticated
    ? [
        { view: 'dashboard', label: 'Clinical Portal', slug: '/dashboard' },
        { view: 'driver', label: 'Driver Safety', slug: '/driver-safety' },
        { view: 'about', label: 'About Us', slug: '/about-us' },
        { view: 'privacy', label: 'Privacy Policy', slug: '/privacy-policy' },
        { view: 'terms', label: 'Terms & Conditions', slug: '/terms-and-conditions' },
      ]
    : [
        { view: 'landing', label: 'Overview', slug: '/' },
        { view: 'register', label: 'Register', slug: '/register' },
        { view: 'about', label: 'About Us', slug: '/about-us' },
        { view: 'privacy', label: 'Privacy Policy', slug: '/privacy-policy' },
        { view: 'terms', label: 'Terms & Conditions', slug: '/terms-and-conditions' },
      ];

  return (
    <nav
      aria-label="Breadcrumb and quick internal navigation"
      className="mb-4 glass-text-container rounded-lg px-4 py-2.5 border border-slate-300/80 flex flex-wrap items-center justify-between gap-3 text-xs no-print"
    >
      <ol className="flex flex-wrap items-center gap-1.5 text-slate-700 font-semibold">
        <li className="inline-flex items-center">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate(isAuthenticated ? 'dashboard' : 'landing');
            }}
            className="inline-flex items-center gap-1 text-teal-800 hover:text-teal-950 hover:underline font-bold cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 text-teal-700 shrink-0" />
            <span>Home</span>
          </a>
        </li>

        {meta.parentView && meta.parentView !== 'landing' && (
          <>
            <li aria-hidden="true" className="text-slate-400">
              <ChevronRight className="w-3.5 h-3.5" />
            </li>
            <li>
              <a
                href={viewToSlug(meta.parentView)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(meta.parentView!);
                }}
                className="text-teal-800 hover:text-teal-950 hover:underline font-bold cursor-pointer"
              >
                {meta.parentLabel}
              </a>
            </li>
          </>
        )}

        <li aria-hidden="true" className="text-slate-400">
          <ChevronRight className="w-3.5 h-3.5" />
        </li>
        <li aria-current="page" className="font-extrabold text-slate-900">
          {meta.breadcrumbLabel}
        </li>
        <li className="hidden sm:inline-flex items-center gap-1 ml-2 text-[11px] font-mono text-slate-500">
          <Globe className="w-3 h-3 text-teal-700 shrink-0" />
          <span>
            {baseDomain}
            {meta.slug}
          </span>
        </li>
      </ol>

      <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-slate-600">
        {internalLinks
          .filter((item) => item.view !== normalizedView)
          .map((item, idx, arr) => (
            <React.Fragment key={item.view}>
              <a
                href={item.slug}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.view);
                }}
                className="hover:text-teal-800 hover:underline transition-colors cursor-pointer whitespace-nowrap"
              >
                {item.label}
              </a>
              {idx < arr.length - 1 && (
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
              )}
            </React.Fragment>
          ))}
      </div>
    </nav>
  );
};

/* ============================================================================
   CUSTOM 404 PAGE (With Single H1, Internal Links & Search Trigger)
   ============================================================================ */
export const NotFound404Page: React.FC<{
  onNavigate: (view: string) => void;
  onOpenSearch: () => void;
  isAuthenticated: boolean;
}> = ({ onNavigate, onOpenSearch, isAuthenticated }) => {
  const requestedPath =
    typeof window !== 'undefined' ? window.location.pathname : '/unknown-route';

  const directoryLinks = [
    {
      view: isAuthenticated ? 'dashboard' : 'landing',
      slug: isAuthenticated ? '/dashboard' : '/',
      title: isAuthenticated ? 'Clinical Portal Dashboard' : 'Home & Clinical Overview',
      description:
        'Return to the main healthcare ecosystem overview, wearable IoT telemetry, and hospital network.',
      icon: LayoutDashboard,
    },
    {
      view: 'register',
      slug: '/register',
      title: 'Clinical Registration Portal',
      description:
        'Onboard as a verified Patient, NMC-registered Doctor, or Accredited Hospital facility.',
      icon: UserPlus,
    },
    {
      view: 'about',
      slug: '/about-us',
      title: 'About Our Organization',
      description:
        'Inspect our clinical mission, trauma response network, security architecture, and governance.',
      icon: Building2,
    },
    {
      view: 'driver',
      slug: '/driver-safety',
      title: 'Driver Safety & Collision Telemetry',
      description:
        'Monitor steering heart-rate sensors, drowsiness alerts, and automatic crash SOS dispatch.',
      icon: Car,
    },
    {
      view: 'privacy',
      slug: '/privacy-policy',
      title: 'Patient & Provider Privacy Policy',
      description:
        'Review our DISHA, ABDM, and ISO/IEC 27001 protected health information privacy standards.',
      icon: FileText,
    },
    {
      view: 'terms',
      slug: '/terms-and-conditions',
      title: 'Clinical Terms & Conditions',
      description:
        'Read our NMC telemedicine practice guidelines, OPD fee transparency, and emergency terms.',
      icon: Scale,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      <div className="glass-card rounded-xl p-6 sm:p-10 border border-slate-300 shadow-xl space-y-6">
        <div className="glass-text-container rounded-lg p-6 sm:p-8 border border-slate-200 space-y-4">
          <div className="text-xs font-extrabold text-teal-800 uppercase tracking-wider flex items-center gap-2">
            <Compass className="w-4 h-4 text-teal-700" />
            <span>HTTP 404 · Route Resolution Diagnostic</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight text-balance">
            404 — Clinical Page or Resource Not Found
          </h1>

          <p className="text-sm text-slate-700 leading-relaxed max-w-2xl">
            The URL path <code className="px-2 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-xs font-bold text-slate-900">{requestedPath}</code> does not correspond to an active clinical page on <strong>shm-systems.org</strong>. Use the verified internal directory links below or search our clinical knowledge base.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={isAuthenticated ? '/dashboard' : '/'}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(isAuthenticated ? 'dashboard' : 'landing');
              }}
              className="px-5 py-2.5 rounded-lg bg-teal-800 hover:bg-teal-900 text-white font-extrabold text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to {isAuthenticated ? 'Clinical Portal' : 'Home Page'}</span>
            </a>

            <button
              type="button"
              onClick={onOpenSearch}
              className="px-4 py-2.5 rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4 text-teal-700" />
              <span>Search Clinical Directory</span>
            </button>
          </div>
        </div>

        {/* Verified Clean URL Slug Directory */}
        <div className="space-y-3">
          <h2 className="text-base font-extrabold text-slate-900">
            Verified Clinical Pages &amp; Clean URL Directory
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {directoryLinks.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.slug}
                  href={item.slug}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.view);
                  }}
                  className="glass-text-container rounded-lg p-4 border border-slate-200 hover:border-teal-600 transition-all flex flex-col justify-between gap-3 cursor-pointer group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="p-2 rounded-lg bg-teal-50 text-teal-800 border border-teal-200">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="font-mono text-[11px] font-bold text-teal-800 group-hover:underline">
                        {item.slug}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-teal-800 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <span className="text-[11px] font-extrabold text-teal-800 flex items-center gap-1">
                    <span>Open Page</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </a>
              );
            })}
          </div>
        </div>

        {/* 24x7 Emergency Assistance Strip */}
        <div className="glass-text-container rounded-lg p-4 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-slate-800 font-semibold">
            <PhoneCall className="w-4 h-4 text-rose-600 shrink-0" />
            <span>
              Need immediate medical trauma dispatch? Call our 24x7 Emergency Hotline at{' '}
              <strong className="font-mono text-rose-700">1-800-555-9111</strong> (or dial 108 / 112).
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-600">
            Support: aivirtualcare@gmail.com
          </span>
        </div>
      </div>
    </div>
  );
};
