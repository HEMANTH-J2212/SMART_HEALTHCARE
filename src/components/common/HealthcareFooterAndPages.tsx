import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  HeartPulse,
  Mail,
  MapPin,
  Pencil,
  PhoneCall,
  Plus,
  Save,
  Search,
  Share2,
  Stethoscope,
  Scale,
  Trash2,
} from 'lucide-react';
import {
  ExpandableFaqSection,
  LastUpdatedAndUtmBar,
  UtmParams,
} from './WebsiteEnhancements';
import {
  CustomSocialLink,
  POLICY_ORDER,
  PolicyKey,
  SERVICE_ORDER,
  SOCIAL_ORDER,
  ServiceKey,
  SocialKey,
  mergeWithDefaultSiteConfig,
  sanitizeExternalUrl,
  saveSiteConfig,
  useSiteConfig,
} from '../../services/siteConfigStore';

export type HealthcareFooterPageKey =
  | 'careers'
  | 'blog'
  | 'partner-with-us'
  | 'sell-with-us'
  | 'order-medicine'
  | 'healthcare-products'
  | 'lab-tests'
  | 'collection-centres'
  | 'browse-medicines'
  | 'browse-molecules'
  | 'browse-cities'
  | 'browse-stores'
  | 'faqs'
  | 'editorial-policy'
  | 'vulnerability-disclosure'
  | 'dark-pattern-declaration'
  | 'customer-support-policy'
  | 'return-policy'
  | 'smart-care-policy'
  | 'community-channels';

export const HEALTHCARE_FOOTER_PAGE_KEYS: ReadonlySet<string> = new Set<string>([
  'careers',
  'blog',
  'partner-with-us',
  'sell-with-us',
  'order-medicine',
  'healthcare-products',
  'lab-tests',
  'collection-centres',
  'browse-medicines',
  'browse-molecules',
  'browse-cities',
  'browse-stores',
  'faqs',
  'editorial-policy',
  'vulnerability-disclosure',
  'dark-pattern-declaration',
  'customer-support-policy',
  'return-policy',
  'smart-care-policy',
  'community-channels',
]);

interface FooterLinkItem {
  label: string;
  view: string;
  href: string;
}

const COMPANY_LINKS: FooterLinkItem[] = [
  { label: 'About Us', view: 'about', href: '/about-us' },
  { label: 'Careers', view: 'careers', href: '/careers' },
  { label: 'Blog', view: 'blog', href: '/blog' },
  { label: 'Partner with Smart Health', view: 'partner-with-us', href: '/partner-with-us' },
  { label: 'Sell at Smart Health', view: 'sell-with-us', href: '/sell-with-us' },
];

const SERVICE_HREFS: Record<ServiceKey, string> = {
  'order-medicine': '/order-medicine',
  'healthcare-products': '/healthcare-products',
  'lab-tests': '/lab-tests',
  'collection-centres': '/collection-centres',
};

const NEED_HELP_LINKS: FooterLinkItem[] = [
  { label: 'Browse All Medicines', view: 'browse-medicines', href: '/medicines' },
  { label: 'Browse All Molecules', view: 'browse-molecules', href: '/molecules' },
  { label: 'Browse All Cities', view: 'browse-cities', href: '/cities' },
  { label: 'Browse All Stores & Hospitals', view: 'browse-stores', href: '/stores' },
  { label: 'FAQs', view: 'faqs', href: '/faqs' },
];

const POLICY_HREFS: Record<PolicyKey, string> = {
  'editorial-policy': '/editorial-policy',
  privacy: '/privacy-policy',
  'vulnerability-disclosure': '/vulnerability-disclosure',
  terms: '/terms-and-conditions',
  'dark-pattern-declaration': '/dark-pattern-declaration',
  'customer-support-policy': '/customer-support-policy',
  'return-policy': '/return-policy',
  'smart-care-policy': '/smart-care-policy',
};

/* ============================================================================
   HEALTHCARE DIRECTORY FOOTER (4-COLUMN LAYOUT)
   ============================================================================ */
export interface HealthcareFooterProps {
  onNavigate: (view: string) => void;
  isAuthenticated: boolean;
  isStrictAdmin?: boolean;
  utmData: UtmParams;
  onResetCookies: () => void;
}

export const HealthcareFooter: React.FC<HealthcareFooterProps> = ({
  onNavigate,
  isAuthenticated,
  isStrictAdmin = false,
  utmData,
  onResetCookies,
}) => {
  const siteConfig = useSiteConfig();

  const servicesLinks: FooterLinkItem[] = SERVICE_ORDER.map((key) => ({
    label: siteConfig.services[key].footerLabel,
    view: key,
    href: SERVICE_HREFS[key],
  }));

  const policyLinks: FooterLinkItem[] = POLICY_ORDER.map((key) => ({
    label: siteConfig.policies[key].footerLabel,
    view: key,
    href: POLICY_HREFS[key],
  }));

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, view: string) => {
    e.preventDefault();
    onNavigate(view);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const renderSocialIcon = (socialKey: SocialKey) => {
    if (socialKey === 'instagram') {
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );
    }
    if (socialKey === 'facebook') {
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
        </svg>
      );
    }
    if (socialKey === 'youtube') {
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
    }
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z" />
      </svg>
    );
  };

  const renderLinkList = (items: FooterLinkItem[]) => (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item.view}>
          <a
            href={item.href}
            onClick={(e) => handleLinkClick(e, item.view)}
            className="text-[14px] leading-snug text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 hover:underline underline-offset-4 transition-colors duration-150 cursor-pointer inline-block"
          >
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <footer className="relative z-10 mt-12 bg-[#f1f6f8] dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        {/* 4-Column Healthcare Information Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-10 pb-10">
          {/* Column 1: Company + Our Services */}
          <div className="space-y-8">
            <div>
              <h2 className="text-[15px] font-bold text-slate-800 dark:text-slate-100 mb-4 tracking-tight">
                Company
              </h2>
              {renderLinkList(COMPANY_LINKS)}
            </div>

            <div>
              <h2 className="text-[15px] font-bold text-slate-800 dark:text-slate-100 mb-4 tracking-tight">
                Our Services
              </h2>
              {renderLinkList(servicesLinks)}
            </div>
          </div>

          {/* Column 2: Need Help */}
          <div>
            <h2 className="text-[15px] font-bold text-slate-800 dark:text-slate-100 mb-4 tracking-tight">
              Need Help
            </h2>
            {renderLinkList(NEED_HELP_LINKS)}
          </div>

          {/* Column 3: Policy Info */}
          <div>
            <h2 className="text-[15px] font-bold text-slate-800 dark:text-slate-100 mb-4 tracking-tight">
              Policy Info
            </h2>
            {renderLinkList(policyLinks)}
          </div>

          {/* Column 4: FOLLOW US + Essential Healthcare Contact */}
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="text-[15px] font-bold text-slate-800 dark:text-slate-100 tracking-tight">
                  FOLLOW US
                </h2>
                {isStrictAdmin && (
                  <a
                    href="/community-channels"
                    onClick={(e) => handleLinkClick(e, 'community-channels')}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 dark:text-teal-400 hover:underline underline-offset-4 cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit Links</span>
                  </a>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {SOCIAL_ORDER.filter((socialKey) => siteConfig.socials[socialKey]?.enabled !== false).map(
                  (socialKey) => {
                    const account = siteConfig.socials[socialKey];
                    const safeUrl = sanitizeExternalUrl(account.url);
                    if (safeUrl) {
                      return (
                        <a
                          key={socialKey}
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Follow Smart Health on ${account.name} (${account.handle})`}
                          title={`${account.name} · ${account.handle}`}
                          className="footer-social-circle w-10 h-10 bg-[#10847e] hover:bg-[#0c6c67] text-white flex items-center justify-center transition-colors duration-150 shadow-2xs cursor-pointer"
                        >
                          {renderSocialIcon(socialKey)}
                        </a>
                      );
                    }
                    return (
                      <a
                        key={socialKey}
                        href="/community-channels"
                        onClick={(e) => handleLinkClick(e, 'community-channels')}
                        aria-label={`Follow Smart Health on ${account.name}`}
                        title={`${account.name} · ${account.handle}`}
                        className="footer-social-circle w-10 h-10 bg-[#10847e] hover:bg-[#0c6c67] text-white flex items-center justify-center transition-colors duration-150 shadow-2xs cursor-pointer"
                      >
                        {renderSocialIcon(socialKey)}
                      </a>
                    );
                  }
                )}

                {(siteConfig.customSocials || [])
                  .filter((item) => item.enabled !== false)
                  .map((item) => {
                    const safeUrl = sanitizeExternalUrl(item.url);
                    const initials = (item.name || 'SC')
                      .trim()
                      .slice(0, 2)
                      .toUpperCase();
                    if (safeUrl) {
                      return (
                        <a
                          key={item.id}
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Follow Smart Health on ${item.name} (${item.handle})`}
                          title={`${item.name}${item.handle ? ` · ${item.handle}` : ''}`}
                          className="footer-social-circle w-10 h-10 bg-[#10847e] hover:bg-[#0c6c67] text-white flex items-center justify-center text-xs font-bold transition-colors duration-150 shadow-2xs cursor-pointer"
                        >
                          {initials}
                        </a>
                      );
                    }
                    return null;
                  })}
              </div>
              <div>
                <a
                  href="/community-channels"
                  onClick={(e) => handleLinkClick(e, 'community-channels')}
                  className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline underline-offset-4 inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>All Official Social Channels</span>
                  <ArrowRight className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div className="pt-2 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <p className="font-bold text-slate-800 dark:text-slate-200">
                {siteConfig.contact.supportBannerTitle}
              </p>
              <p>
                Emergency Hotline:{' '}
                <span className="font-mono font-bold text-rose-700 dark:text-rose-400">
                  {siteConfig.contact.emergencyHotline}
                </span>
              </p>
              <p>
                Care Desk:{' '}
                <span className="font-mono text-slate-700 dark:text-slate-300">
                  {siteConfig.contact.careDeskEmail}
                </span>
              </p>
              <p className="text-[11px] leading-relaxed">
                {siteConfig.contact.officeAddress}
              </p>
            </div>
          </div>
        </div>

        {/* Brand & Legal Compliance Strip */}
        <div className="pt-6 border-t border-slate-300/70 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-teal-700 text-white rounded-md shadow-2xs shrink-0">
              <HeartPulse className="w-4 h-4" />
            </div>
            <div>
              <a
                href={isAuthenticated ? '/dashboard' : '/'}
                onClick={(e) => handleLinkClick(e, isAuthenticated ? 'dashboard' : 'landing')}
                className="font-bold text-slate-900 dark:text-slate-100 hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
              >
                Smart Health Management &amp; Accident Prevention System
              </a>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                NMC Verified Clinical Network · NABL Diagnostics · DISHA &amp; ABDM Aligned · © 2026 Smart Health
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 dark:text-slate-400">
            <span>UPI &amp; Cards Accepted</span>
            <span aria-hidden="true">·</span>
            <span>Ayushman Bharat PM-JAY</span>
            <span aria-hidden="true">·</span>
            <span>ISO/IEC 27001 Aligned</span>
          </div>
        </div>

        <LastUpdatedAndUtmBar
          utmData={utmData}
          onNavigate={onNavigate}
          onResetCookies={onResetCookies}
        />
      </div>
    </footer>
  );
};

/* ============================================================================
   STATIC REFERENCE DATASETS FOR DEDICATED HEALTHCARE DIRECTORY PAGES
   ============================================================================ */

const OPEN_ROLES = [
  { id: 'role-1', title: 'Clinical Telemedicine Physician (MBBS / MD)', dept: 'Clinical Care', location: 'Hyderabad · Remote Hybrid', type: 'Full-time' },
  { id: 'role-2', title: 'Registered Clinical Pharmacist (B.Pharm)', dept: 'Pharmacy Ops', location: 'Bengaluru · On-site', type: 'Full-time' },
  { id: 'role-3', title: 'Embedded IoT Vital Sensor Engineer', dept: 'Engineering', location: 'Hyderabad · Hybrid', type: 'Full-time' },
  { id: 'role-4', title: 'Emergency Trauma Dispatch Coordinator', dept: 'Trauma Response', location: 'Chennai · Rotational Shifts', type: 'Full-time' },
  { id: 'role-5', title: 'NABL Quality & Phlebotomy Lead', dept: 'Diagnostics', location: 'Mumbai · On-site', type: 'Full-time' },
  { id: 'role-6', title: 'Healthcare Security & Compliance Analyst', dept: 'Engineering', location: 'Remote (India)', type: 'Full-time' },
];

const BLOG_ARTICLES = [
  {
    id: 'blog-1',
    category: 'Cardiology',
    title: 'Recognizing Silent Hypertension with Continuous Home Vital Telemetry',
    author: 'Dr. Ananya Rao, MD (Cardiology)',
    date: 'November 18, 2026',
    readTime: '5 min read',
    summary:
      'Why morning and evening resting blood pressure logs reveal masked hypertension far earlier than annual clinic visits alone.',
    body: [
      'Hypertension rarely presents early symptoms, yet sustained systolic readings above 140 mmHg steadily strain arterial walls, kidneys, and retinal vessels. Single in-clinic measurements can also miss masked hypertension or over-report white-coat spikes.',
      'Structured home monitoring—two seated readings taken one minute apart before morning medication and before dinner—gives physicians a reliable 7-day trend. Connected pulse and blood pressure kits automatically chart these values so care teams can adjust dosage safely without waiting for an acute episode.',
      'Seek immediate medical evaluation if blood pressure exceeds 180/120 mmHg accompanied by chest tightness, shortness of breath, vision changes, or sudden weakness.',
    ],
  },
  {
    id: 'blog-2',
    category: 'Medication Safety',
    title: 'How to Read Prescription Salt Compositions & Avoid Therapeutic Duplication',
    author: 'Dr. Vikram Mehta, Clinical Pharmacology',
    date: 'November 12, 2026',
    readTime: '4 min read',
    summary:
      'A practical guide to checking active molecules on medicine strips so you never accidentally double-dose paracetamol or blood pressure salts.',
    body: [
      'Many combination cold, fever, and pain tablets share the same underlying active molecule—most commonly Paracetamol (Acetaminophen) or Diclofenac—under different brand names. Taking two products simultaneously can unintentionally exceed safe daily liver limits.',
      'Before starting a new prescription, compare the generic molecule line printed beneath the brand name on every strip. Keep an updated active medication list inside your Patient Health Portal so your doctor and dispensing pharmacist can screen interactions automatically.',
      'Never discontinue prescribed antibiotics, antihypertensives, or insulin abruptly without physician confirmation.',
    ],
  },
  {
    id: 'blog-3',
    category: 'IoT Telemetry',
    title: 'Preventing Highway Fatigue Accidents with Steering Heart-Rate & Blink Alerts',
    author: 'Smart Health Road Safety Engineering Team',
    date: 'November 4, 2026',
    readTime: '6 min read',
    summary:
      'How real-time heart-rate variability and drowsiness alerts intervene seconds before micro-sleep turns into a high-speed collision.',
    body: [
      'Late-night commercial and highway drivers face acute micro-sleep risk between 1:00 AM and 5:00 AM. By the time a vehicle drifts out of its lane, reaction windows have already narrowed to less than one second.',
      'Our Driver Safety module tracks resting pulse slowdown, blink duration, and cabin air quality alongside 3-axis collision sensors. When fatigue thresholds trigger, an immediate cabin alert prompts a rest stop, while high-G impact readings automatically transmit GPS coordinates to the nearest participating trauma ER.',
    ],
  },
  {
    id: 'blog-4',
    category: 'Preventive Care',
    title: 'Annual Diagnostic Markers Every Adult Over 30 Should Track',
    author: 'Dr. Priya Nair, MD (Internal Medicine)',
    date: 'October 27, 2026',
    readTime: '5 min read',
    summary:
      'A concise breakdown of HbA1c, Fasting Lipid Profile, Thyroid (TSH), Kidney Function, and Vitamin B12/D screening intervals.',
    body: [
      'Preventive lab work establishes your personal clinical baseline while imbalances are still reversible through nutrition, sleep, and targeted therapy. Key annual markers include HbA1c for 3-month average glucose, Fasting Lipid Profile (LDL, HDL, Triglycerides), Complete Blood Count (CBC), Thyroid Stimulating Hormone (TSH), and Liver/Kidney panels.',
      'For accurate lipid and fasting glucose readings, maintain an 8 to 10 hour overnight fast with plain water permitted, and schedule early-morning home sample collection with an NABL-accredited lab.',
    ],
  },
];


const MOLECULES_INDEX = [
  { name: 'Amlodipine', className: 'Calcium Channel Blocker', use: 'Management of high blood pressure (hypertension) and chronic stable angina.', caution: 'Monitor standing blood pressure and ankle swelling; take at the same time daily.' },
  { name: 'Atorvastatin', className: 'HMG-CoA Reductase Inhibitor (Statin)', use: 'Lowers elevated LDL cholesterol and triglycerides to reduce cardiovascular risk.', caution: 'Report unexplained muscle pain or weakness; periodic liver enzyme checks advised.' },
  { name: 'Azithromycin', className: 'Macrolide Antibiotic', use: 'Treats bacterial respiratory, ear, and soft-tissue infections under medical prescription.', caution: 'Complete the full prescribed course; never self-medicate antibiotics for viral colds.' },
  { name: 'Cetirizine', className: 'Second-Generation Antihistamine', use: 'Relieves allergic rhinitis, sneezing, itching, and urticaria.', caution: 'May cause mild drowsiness in some adults; avoid combining with sedatives.' },
  { name: 'Cholecalciferol (Vitamin D3)', className: 'Fat-Soluble Vitamin', use: 'Corrects Vitamin D deficiency and supports calcium absorption and bone density.', caution: 'Avoid exceeding prescribed weekly/monthly megadose intervals without serum 25-OH Vitamin D testing.' },
  { name: 'Levothyroxine', className: 'Synthetic Thyroid Hormone', use: 'Replaces deficient thyroid hormone in hypothyroidism.', caution: 'Take on an empty stomach 30–60 minutes before breakfast; separate from calcium or iron supplements by 4 hours.' },
  { name: 'Metformin', className: 'Biguanide Antihyperglycemic', use: 'First-line oral therapy for Type 2 diabetes mellitus to improve insulin sensitivity.', caution: 'Take with meals to minimize gastric upset; monitor kidney function (eGFR) and Vitamin B12 periodically.' },
  { name: 'Omeprazole / Pantoprazole', className: 'Proton Pump Inhibitor (PPI)', use: 'Reduces excess gastric acid in GERD, peptic ulcers, and erosive esophagitis.', caution: 'Best taken 30 minutes before breakfast; long-term use requires physician review.' },
  { name: 'Paracetamol (Acetaminophen)', className: 'Analgesic & Antipyretic', use: 'Reduces fever and mild-to-moderate pain.', caution: 'Do not exceed 4,000 mg in 24 hours across all combination medicines; lower limits apply in liver disease.' },
  { name: 'Salbutamol', className: 'Short-Acting Beta-2 Agonist (SABA)', use: 'Rapid bronchodilation for acute asthma wheezing and bronchospasm.', caution: 'Frequent rescue inhaler use indicates poorly controlled asthma—consult your pulmonologist.' },
  { name: 'Telmisartan', className: 'Angiotensin II Receptor Blocker (ARB)', use: 'Controls hypertension and provides renal protection in diabetic patients.', caution: 'Contraindicated during pregnancy; monitor serum potassium and creatinine.' },
];

const CITIES_COVERAGE = [
  { city: 'Hyderabad', state: 'Telangana', hospitals: 42, labs: 18, delivery: 'Same-day & 2-hour express', trauma24x7: true },
  { city: 'Bengaluru', state: 'Karnataka', hospitals: 54, labs: 24, delivery: 'Same-day & 2-hour express', trauma24x7: true },
  { city: 'Chennai', state: 'Tamil Nadu', hospitals: 38, labs: 16, delivery: 'Same-day delivery', trauma24x7: true },
  { city: 'Mumbai', state: 'Maharashtra', hospitals: 61, labs: 29, delivery: 'Same-day & 2-hour express', trauma24x7: true },
  { city: 'New Delhi & NCR', state: 'Delhi NCR', hospitals: 58, labs: 26, delivery: 'Same-day & 2-hour express', trauma24x7: true },
  { city: 'Pune', state: 'Maharashtra', hospitals: 31, labs: 14, delivery: 'Same-day delivery', trauma24x7: true },
  { city: 'Vijayawada', state: 'Andhra Pradesh', hospitals: 19, labs: 9, delivery: 'Same-day delivery', trauma24x7: true },
  { city: 'Visakhapatnam', state: 'Andhra Pradesh', hospitals: 22, labs: 11, delivery: 'Same-day delivery', trauma24x7: true },
  { city: 'Kolkata', state: 'West Bengal', hospitals: 35, labs: 15, delivery: 'Same-day delivery', trauma24x7: true },
  { city: 'Ahmedabad', state: 'Gujarat', hospitals: 28, labs: 12, delivery: 'Same-day delivery', trauma24x7: true },
  { city: 'Jaipur', state: 'Rajasthan', hospitals: 21, labs: 10, delivery: 'Next-day & express', trauma24x7: true },
  { city: 'Kochi', state: 'Kerala', hospitals: 24, labs: 11, delivery: 'Same-day delivery', trauma24x7: true },
];

const STORES_AND_HOSPITALS = [
  { name: 'Smart Health Central Multi-Specialty & Trauma Hospital', type: 'Accredited Hospital', city: 'Hyderabad', address: 'Jubilee Hills Medical Enclave, Road No. 36', hours: 'Open 24x7 (ER & Pharmacy)', verified: 'NABH & Clinical Establishments Act' },
  { name: 'Smart Health 24x7 Clinical Pharmacy — Banjara Hills', type: 'Licensed Pharmacy Store', city: 'Hyderabad', address: 'Road No. 12, Banjara Hills', hours: 'Open 24x7', verified: 'State Drug Control Licensed' },
  { name: 'Apex Heart & Critical Care Institute', type: 'Accredited Hospital', city: 'Bengaluru', address: 'Indiranagar 100ft Road, HAL 2nd Stage', hours: 'Open 24x7 (Cardiac ICU & ER)', verified: 'NABH Gold Accredited' },
  { name: 'Smart Health 24x7 Clinical Pharmacy — Koramangala', type: 'Licensed Pharmacy Store', city: 'Bengaluru', address: '80 Feet Road, 4th Block', hours: '7:00 AM – 11:30 PM', verified: 'State Drug Control Licensed' },
  { name: 'Metro Trauma & Neuro Sciences Hospital', type: 'Accredited Hospital', city: 'Chennai', address: 'Anna Salai, Nandanam', hours: 'Open 24x7 (Stroke & Trauma Unit)', verified: 'NABH Accredited' },
  { name: 'Smart Health 24x7 Clinical Pharmacy — Andheri West', type: 'Licensed Pharmacy Store', city: 'Mumbai', address: 'Link Road, Andheri West', hours: 'Open 24x7', verified: 'FDA Maharashtra Licensed' },
  { name: 'Coastal Super-Specialty Hospital & Pharmacy', type: 'Accredited Hospital', city: 'Visakhapatnam', address: 'Health City, Arilova', hours: 'Open 24x7', verified: 'NABH & Ayushman Empaneled' },
  { name: 'Capital Medical Centre & Diagnostics', type: 'Accredited Hospital', city: 'New Delhi', address: 'Ring Road, South Extension', hours: 'Open 24x7', verified: 'NABH & NABL Accredited' },
];

/* ============================================================================
   SHARED PAGE SHELL FOR DEDICATED FOOTER PAGES
   ============================================================================ */
interface PageShellProps {
  sectionLabel: string;
  title: string;
  subtitle: string;
  updatedDate?: string;
  onBack: () => void;
  children: React.ReactNode;
}

const DedicatedPageShell: React.FC<PageShellProps> = ({
  sectionLabel,
  title,
  subtitle,
  updatedDate,
  onBack,
  children,
}) => (
  <div className="max-w-5xl mx-auto space-y-6 py-4 pb-10">
    <div className="bg-white dark:bg-slate-900 rounded-xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-1.5 max-w-2xl">
          <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">
            {sectionLabel}
            {updatedDate ? (
              <span className="text-slate-500 dark:text-slate-400 font-normal">
                {' '}· Effective {updatedDate}
              </span>
            ) : null}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight text-balance">
            {title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Home</span>
        </button>
      </div>

      {children}
    </div>
  </div>
);

/* ============================================================================
   DEDICATED SEPARATE PAGE ROUTER FOR ALL FOOTER LINKS
   ============================================================================ */
export interface HealthcareInfoPageProps {
  pageKey: HealthcareFooterPageKey;
  onBack: () => void;
  onNavigate: (view: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenContact: () => void;
  isAuthenticated: boolean;
  isStrictAdmin: boolean;
  adminEmail: string;
}

export const HealthcareInfoPage: React.FC<HealthcareInfoPageProps> = ({
  pageKey,
  onBack,
  onNavigate,
  onOpenAuth,
  onOpenContact,
  isAuthenticated,
  isStrictAdmin,
  adminEmail,
}) => {
  const siteConfig = useSiteConfig();

  // Interactive filters & form states scoped cleanly per page
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [selectedLetter, setSelectedLetter] = useState('All');
  const [expandedBlogId, setExpandedBlogId] = useState<string>(BLOG_ARTICLES[0].id);
  const [appliedRoleId, setAppliedRoleId] = useState<string | null>(null);

  // Reusable inquiry/disclosure form state
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formOrg, setFormOrg] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);

  // Inline Admin Social Links Editor state (active on /community-channels for Master Admin)
  const [isEditingSocials, setIsEditingSocials] = useState(false);
  const [socialDraft, setSocialDraft] = useState(() => mergeWithDefaultSiteConfig(siteConfig));
  const [savingSocials, setSavingSocials] = useState(false);
  const [socialSaveStatus, setSocialSaveStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const openInlineSocialEditor = () => {
    setSocialDraft(mergeWithDefaultSiteConfig(siteConfig));
    setSocialSaveStatus(null);
    setIsEditingSocials(true);
  };

  const handleInlineSocialSave = async () => {
    setSavingSocials(true);
    setSocialSaveStatus(null);
    try {
      const nextPayload = mergeWithDefaultSiteConfig({
        ...siteConfig,
        socials: socialDraft.socials,
        customSocials: socialDraft.customSocials,
      });
      const result = await saveSiteConfig(nextPayload, adminEmail || 'aivirtualcare@gmail.com');
      if (result.ok) {
        setSocialDraft(result.config);
        setSocialSaveStatus({
          type: 'success',
          text: 'Social media links saved and published live to the footer and channels directory.',
        });
      } else {
        setSocialSaveStatus({
          type: 'error',
          text: result.error || 'Could not save social links. Verify Master Admin sign-in.',
        });
      }
    } catch (err: any) {
      setSocialSaveStatus({
        type: 'error',
        text: err?.message || 'Unexpected error while saving social links.',
      });
    } finally {
      setSavingSocials(false);
    }
  };

  const resetForm = () => {
    setFormName('');
    setFormEmail('');
    setFormOrg('');
    setFormMessage('');
    setFormSubmitted(false);
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formEmail.trim()) return;
    setFormSubmitted(true);
  };

  // 1. CAREERS
  if (pageKey === 'careers') {
    const depts = ['All', 'Clinical Care', 'Engineering', 'Pharmacy Ops', 'Diagnostics', 'Trauma Response'];
    const filteredRoles = OPEN_ROLES.filter(
      (r) => selectedFilter === 'All' || r.dept === selectedFilter
    );

    return (
      <DedicatedPageShell
        sectionLabel="Company · Careers"
        title="Build Life-Saving Healthcare Infrastructure"
        subtitle="Join physicians, clinical pharmacists, diagnostic leads, and engineers delivering connected patient care and road accident prevention across India."
        onBack={onBack}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-2">
          <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1.5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Clinical-First Culture</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Every product decision is reviewed by NMC-registered doctors and hospital operations leaders to prioritize patient safety.
            </p>
          </div>
          <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1.5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Family Health Coverage</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Comprehensive cashless health insurance for you, your spouse, children, and parents, plus free annual NABL checkups.
            </p>
          </div>
          <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1.5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Learning &amp; CME Stipend</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Annual funding for medical conferences, clinical certifications, and embedded IoT or cloud security coursework.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Open Positions ({filteredRoles.length})
            </h2>
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {depts.map((dept) => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedFilter(dept)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    selectedFilter === dept
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
            {filteredRoles.map((role) => (
              <div
                key={role.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {role.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {role.dept} · {role.location} · {role.type}
                  </p>
                </div>
                {appliedRoleId === role.id ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 whitespace-nowrap">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Interest Recorded · Send CV to {siteConfig.contact.careDeskEmail}</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAppliedRoleId(role.id)}
                    className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
                  >
                    Apply for Role
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </DedicatedPageShell>
    );
  }

  // 2. BLOG
  if (pageKey === 'blog') {
    const categories = ['All', 'Cardiology', 'Medication Safety', 'IoT Telemetry', 'Preventive Care'];
    const filteredPosts = BLOG_ARTICLES.filter((post) => {
      const matchesCat = selectedFilter === 'All' || post.category === selectedFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.summary.toLowerCase().includes(q) ||
        post.author.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    return (
      <DedicatedPageShell
        sectionLabel="Company · Clinical Journal & Blog"
        title="Evidence-Based Health Guides & Preventive Care Articles"
        subtitle="Physician-reviewed insights on chronic care management, safe medication usage, diagnostic testing, and wearable safety telemetry."
        onBack={onBack}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  selectedFilter === cat
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles or topics..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700"
            />
          </div>
        </div>

        <div className="space-y-4">
          {filteredPosts.map((post) => {
            const isOpen = expandedBlogId === post.id;
            return (
              <article
                key={post.id}
                className="p-5 sm:p-6 rounded-lg border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-teal-700 dark:text-teal-400">{post.category}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{post.date}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{post.readTime}</span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  {post.title}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Reviewed by {post.author}
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {post.summary}
                </p>

                {isOpen && (
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {post.body.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setExpandedBlogId(isOpen ? '' : post.id)}
                  className="text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>{isOpen ? 'Collapse Article' : 'Read Full Article'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </article>
            );
          })}
          {filteredPosts.length === 0 && (
            <p className="text-sm text-slate-500 py-6 text-center">
              No health articles matched your search query.
            </p>
          )}
        </div>
      </DedicatedPageShell>
    );
  }

  // 3. PARTNER WITH SMART HEALTH
  if (pageKey === 'partner-with-us') {
    return (
      <DedicatedPageShell
        sectionLabel="Company · Institutional Partnerships"
        title="Partner with Smart Health Clinical Network"
        subtitle="Connect your accredited hospital, NABL diagnostic laboratory, or ambulance network to real-time patient telemetry, digital OPD referrals, and automated trauma alerts."
        onBack={onBack}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2">
            <Building2 className="w-5 h-5 text-teal-700 dark:text-teal-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Hospitals &amp; Trauma Centers</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Manage live ICU and general bed visibility, verify affiliated doctors, receive instant SOS emergency alerts, and streamline OPD appointments.
            </p>
          </div>
          <div className="p-5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2">
            <FlaskConical className="w-5 h-5 text-teal-700 dark:text-teal-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">NABL Diagnostic Laboratories</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Offer scheduled home sample collection and deliver structured digital diagnostic reports straight to patient and physician dashboards.
            </p>
          </div>
          <div className="p-5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2">
            <Stethoscope className="w-5 h-5 text-teal-700 dark:text-teal-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">NMC-Registered Doctors</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Consult with patients via OPD or telemedicine, inspect live wearable vital sign trends, and issue verifiable digital prescriptions.
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Ready to register your Hospital or Clinical Practice?
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Use our official onboarding portal to submit your Clinical Establishment license or NMC medical registration for rapid verification.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="px-5 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Open Registration Portal</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Partnership Inquiry Form */}
        <div className="p-5 sm:p-6 rounded-lg border border-slate-200 dark:border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Institutional Partnership Inquiry
          </h2>
          {formSubmitted ? (
            <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                Thank you, {formName}. Our partnerships team has received your inquiry for {formOrg || 'your organization'} and will contact {formEmail} within 1 business day.
              </span>
              <button type="button" onClick={resetForm} className="underline font-bold cursor-pointer shrink-0">
                Submit Another
              </button>
            </div>
          ) : (
            <form onSubmit={handleInquirySubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name *</label>
                <input type="text" required value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Dr. / Administrator Name" className="w-full px-3 py-2 rounded-lg" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Official Email *</label>
                <input type="email" required value={formEmail} onChange={(e) => setFormEmail(e.target.value)} placeholder="partnerships@hospital.org" className="w-full px-3 py-2 rounded-lg" />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Hospital / Lab / Organization Name</label>
                <input type="text" value={formOrg} onChange={(e) => setFormOrg(e.target.value)} placeholder="Facility name and city" className="w-full px-3 py-2 rounded-lg" />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Partnership Scope</label>
                <textarea rows={3} value={formMessage} onChange={(e) => setFormMessage(e.target.value)} placeholder="Share bed capacity, diagnostic accreditations, or fleet coverage details..." className="w-full px-3 py-2 rounded-lg" />
              </div>
              <div className="sm:col-span-2">
                <button type="submit" className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer">
                  Submit Partnership Inquiry
                </button>
              </div>
            </form>
          )}
        </div>
      </DedicatedPageShell>
    );
  }

  // 4. SELL AT SMART HEALTH
  if (pageKey === 'sell-with-us') {
    return (
      <DedicatedPageShell
        sectionLabel="Company · Pharmacy & Device Sellers"
        title="Sell Medicines & Certified Medical Devices on Smart Health"
        subtitle="Onboard your licensed retail pharmacy or CDSCO-compliant medical device brand to reach verified patients and hospitals nationwide."
        onBack={onBack}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed">
          <div className="p-5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2.5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Mandatory Seller Compliance Requirements</h2>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400 list-disc pl-4">
              <li>Valid State Drug Control Retail / Wholesale License (Form 20 / 21 / 20B / 21B) for medicine fulfillment.</li>
              <li>Registered Pharmacist supervision for every Schedule H and H1 prescription order.</li>
              <li>Active GSTIN, PAN, and verified bank settlement account in the legal entity name.</li>
              <li>Temperature-controlled storage audit for insulin, vaccines, and cold-chain biologics.</li>
              <li>CDSCO / BIS / ISO 13485 documentation for diagnostic devices and IoT vital telemetry hardware.</li>
            </ul>
          </div>

          <div className="p-5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2.5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">How Onboarding Works</h2>
            <ol className="space-y-2 text-slate-600 dark:text-slate-400 list-decimal pl-4">
              <li>Submit business registration, GSTIN, and drug/device license credentials below.</li>
              <li>Our compliance audit desk verifies statutory documents within 48 business hours.</li>
              <li>Sync your catalog inventory, expiry batches, and local PIN-code delivery radius.</li>
              <li>Receive verified orders with transparent payout settlement on a predictable weekly cycle.</li>
            </ol>
          </div>
        </div>

        <div className="p-5 sm:p-6 rounded-lg border border-slate-200 dark:border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Seller Onboarding Request</h2>
          {formSubmitted ? (
            <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                Seller application received for {formOrg || formName}. Our merchant compliance team will email onboarding steps to {formEmail}.
              </span>
              <button type="button" onClick={resetForm} className="underline font-bold cursor-pointer shrink-0">
                New Application
              </button>
            </div>
          ) : (
            <form onSubmit={handleInquirySubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Contact Person *</label>
                <input type="text" required value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Owner or Operations Manager" className="w-full px-3 py-2 rounded-lg" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Business Email *</label>
                <input type="email" required value={formEmail} onChange={(e) => setFormEmail(e.target.value)} placeholder="sales@pharmacy.in" className="w-full px-3 py-2 rounded-lg" />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Pharmacy / Brand Legal Name &amp; City</label>
                <input type="text" value={formOrg} onChange={(e) => setFormOrg(e.target.value)} placeholder="Registered store or medical brand name" className="w-full px-3 py-2 rounded-lg" />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Product Categories &amp; License Notes</label>
                <textarea rows={3} value={formMessage} onChange={(e) => setFormMessage(e.target.value)} placeholder="Prescription medicines, OTC wellness, or medical devices..." className="w-full px-3 py-2 rounded-lg" />
              </div>
              <div className="sm:col-span-2">
                <button type="submit" className="px-5 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs cursor-pointer">
                  Request Seller Onboarding
                </button>
              </div>
            </form>
          )}
        </div>
      </DedicatedPageShell>
    );
  }

  // 5. ORDER MEDICINE (LIVE CMS-DRIVEN)
  if (pageKey === 'order-medicine') {
    const svc = siteConfig.services['order-medicine'];
    const q = searchQuery.trim().toLowerCase();
    const matches = svc.medicines.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.molecule.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
    );

    return (
      <DedicatedPageShell
        sectionLabel={svc.sectionLabel}
        title={svc.title}
        subtitle={svc.subtitle}
        onBack={onBack}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {svc.steps.map((step, idx) => (
            <div key={`${step.title}-${idx}`} className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1">
              <p className="font-bold text-slate-900 dark:text-slate-100">{step.title}</p>
              <p className="text-slate-600 dark:text-slate-400">{step.description}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search medicine name, salt, or therapeutic category..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg"
            />
          </div>
          <button
            type="button"
            onClick={() => (isAuthenticated ? onNavigate('dashboard') : onOpenAuth('login'))}
            className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            {isAuthenticated ? 'Open Patient Portal to Order' : 'Sign In to Order Medicines'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {matches.map((med, idx) => (
            <div
              key={`${med.name}-${idx}`}
              className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4"
            >
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{med.name}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Salt: {med.molecule} · {med.pack}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {med.category} · {med.rx ? 'Prescription Required (Rx)' : 'Over-the-Counter (OTC)'}
                </p>
              </div>
              <div className="text-right shrink-0 space-y-1.5">
                <div className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {med.price}
                </div>
                <button
                  type="button"
                  onClick={() => (isAuthenticated ? onNavigate('dashboard') : onOpenAuth('login'))}
                  className="text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                >
                  Order
                </button>
              </div>
            </div>
          ))}
        </div>
      </DedicatedPageShell>
    );
  }

  // 6. HEALTHCARE PRODUCTS (LIVE CMS-DRIVEN)
  if (pageKey === 'healthcare-products') {
    const svc = siteConfig.services['healthcare-products'];
    const categories = ['All', ...Array.from(new Set(svc.products.map((p) => p.category).filter(Boolean)))];
    const activeCat = categories.includes(selectedFilter) ? selectedFilter : 'All';
    const filtered = svc.products.filter(
      (p) => activeCat === 'All' || p.category === activeCat
    );

    return (
      <DedicatedPageShell
        sectionLabel={svc.sectionLabel}
        title={svc.title}
        subtitle={svc.subtitle}
        onBack={onBack}
      >
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeCat === cat
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item, idx) => (
            <div
              key={`${item.name}-${idx}`}
              className="p-5 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">{item.category}</p>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">{item.name}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item.detail}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
                <span className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {item.price}
                </span>
                <button
                  type="button"
                  onClick={() => (isAuthenticated ? onNavigate('dashboard') : onOpenAuth('login'))}
                  className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer"
                >
                  {isAuthenticated ? 'Order in Marketplace' : 'Sign In to Order'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </DedicatedPageShell>
    );
  }

  // 7. LAB TESTS (LIVE CMS-DRIVEN)
  if (pageKey === 'lab-tests') {
    const svc = siteConfig.services['lab-tests'];
    const categories = ['All', ...Array.from(new Set(svc.packages.map((p) => p.category).filter(Boolean)))];
    const activeCat = categories.includes(selectedFilter) ? selectedFilter : 'All';
    const filtered = svc.packages.filter(
      (pkg) => activeCat === 'All' || pkg.category === activeCat
    );

    return (
      <DedicatedPageShell
        sectionLabel={svc.sectionLabel}
        title={svc.title}
        subtitle={svc.subtitle}
        onBack={onBack}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  activeCat === cat
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('collection-centres')}
            className="text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
          >
            Find Nearest Collection Centre →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((pkg, idx) => (
            <div
              key={`${pkg.name}-${idx}`}
              className="p-5 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-teal-700 dark:text-teal-400">{pkg.category}</span>
                  {' · '}
                  {pkg.fasting}
                  {' · '}
                  Report in {pkg.reportTime}
                </p>
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{pkg.name}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Includes: {pkg.includes}
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
                <span className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {pkg.price}
                </span>
                <button
                  type="button"
                  onClick={() => (isAuthenticated ? onNavigate('dashboard') : onOpenAuth('login'))}
                  className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer"
                >
                  {isAuthenticated ? 'Book in Lab Portal' : 'Sign In to Book Test'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </DedicatedPageShell>
    );
  }

  // 8. FIND NEAREST COLLECTION CENTRE (LIVE CMS-DRIVEN)
  if (pageKey === 'collection-centres') {
    const svc = siteConfig.services['collection-centres'];
    const q = searchQuery.trim().toLowerCase();
    const filtered = svc.centres.filter(
      (c) =>
        !q ||
        c.city.toLowerCase().includes(q) ||
        c.pincode.includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q)
    );

    return (
      <DedicatedPageShell
        sectionLabel={svc.sectionLabel}
        title={svc.title}
        subtitle={svc.subtitle}
        onBack={onBack}
      >
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by city, area, or 6-digit PIN code (e.g., Hyderabad, 500033)..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((centre, idx) => (
            <div
              key={`${centre.name}-${centre.pincode}-${idx}`}
              className="p-5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{centre.name}</h2>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400 shrink-0">
                  PIN {centre.pincode}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-teal-700 shrink-0 mt-0.5" />
                <span>{centre.address}, {centre.city}</span>
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {centre.hours} · {centre.homePickup ? 'Home Collection Available' : 'Walk-In Only'} · Tel:{' '}
                <span className="font-mono">{centre.phone}</span>
              </p>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="text-sm text-slate-500 py-6 col-span-full text-center">
              No collection centres matched "{searchQuery}". Try searching Hyderabad, Bengaluru, Chennai, Mumbai, or New Delhi.
            </p>
          )}
        </div>
      </DedicatedPageShell>
    );
  }

  // 9. BROWSE ALL MEDICINES (SYNCS WITH LIVE MEDICINE CATALOG)
  if (pageKey === 'browse-medicines') {
    const liveMedicines = siteConfig.services['order-medicine'].medicines;
    const dynamicLetters = [
      'All',
      ...Array.from(
        new Set(
          liveMedicines
            .map((m) => m.name.trim().charAt(0).toUpperCase())
            .filter((ch) => /[A-Z]/.test(ch))
        )
      ).sort(),
    ];
    const letters = dynamicLetters.length > 1 ? dynamicLetters : ['All'];
    const activeLetter = letters.includes(selectedLetter) ? selectedLetter : 'All';
    const q = searchQuery.trim().toLowerCase();
    const filtered = liveMedicines.filter((m) => {
      const matchLetter = activeLetter === 'All' || m.name.toUpperCase().startsWith(activeLetter);
      const matchQuery =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.molecule.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q);
      return matchLetter && matchQuery;
    });

    return (
      <DedicatedPageShell
        sectionLabel="Need Help · Medicine Directory"
        title="Browse All Medicines (A–Z Index)"
        subtitle="Search verified generic and branded medicines with active salt compositions, pack sizes, and prescription classification."
        onBack={onBack}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {letters.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setSelectedLetter(l)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeLetter === l
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter medicine or salt..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg"
            />
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="py-3 px-4 font-bold">Medicine Name</th>
                <th className="py-3 px-4 font-bold">Active Molecule</th>
                <th className="py-3 px-4 font-bold">Therapeutic Class</th>
                <th className="py-3 px-4 font-bold">Requirement</th>
                <th className="py-3 px-4 font-bold text-right">MRP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filtered.map((m) => (
                <tr key={m.name} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">
                    {m.name}
                    <div className="text-[11px] font-normal text-slate-500">{m.pack}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{m.molecule}</td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{m.category}</td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                    {m.rx ? 'Prescription (Rx)' : 'OTC'}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100">
                    {m.price}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DedicatedPageShell>
    );
  }

  // 10. BROWSE ALL MOLECULES
  if (pageKey === 'browse-molecules') {
    const q = searchQuery.trim().toLowerCase();
    const filtered = MOLECULES_INDEX.filter(
      (mol) =>
        !q ||
        mol.name.toLowerCase().includes(q) ||
        mol.className.toLowerCase().includes(q) ||
        mol.use.toLowerCase().includes(q)
    );

    return (
      <DedicatedPageShell
        sectionLabel="Need Help · Pharmacological Reference"
        title="Browse All Molecules & Active Salts"
        subtitle="Physician-reviewed overview of common pharmacological molecules, therapeutic indications, and essential patient safety cautions."
        onBack={onBack}
      >
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search molecule or therapeutic class..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg"
          />
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
          {filtered.map((mol) => (
            <div key={mol.name} className="p-4 sm:p-5 space-y-1.5">
              <div className="flex flex-wrap items-baseline gap-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{mol.name}</h2>
                <span className="text-xs text-teal-700 dark:text-teal-400 font-medium">
                  · {mol.className}
                </span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <strong>Primary Indication:</strong> {mol.use}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                <strong>Clinical Caution:</strong> {mol.caution}
              </p>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Medical disclaimer: Molecule summaries are provided for educational reference only and do not substitute for an individualized consultation with a registered physician.
        </p>
      </DedicatedPageShell>
    );
  }

  // 11. BROWSE ALL CITIES
  if (pageKey === 'browse-cities') {
    const q = searchQuery.trim().toLowerCase();
    const filtered = CITIES_COVERAGE.filter(
      (c) => !q || c.city.toLowerCase().includes(q) || c.state.toLowerCase().includes(q)
    );

    return (
      <DedicatedPageShell
        sectionLabel="Need Help · Regional Coverage"
        title="Browse All Cities Served by Smart Health"
        subtitle="Explore active metropolitan and regional healthcare hubs offering accredited partner hospitals, NABL home sample pickup, medicine delivery, and 24x7 trauma coordination."
        onBack={onBack}
      >
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by city or state..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <div
              key={item.city}
              className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1.5"
            >
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{item.city}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{item.state}</p>
              <p className="text-xs text-slate-700 dark:text-slate-300 font-mono tabular-nums pt-1">
                {item.hospitals} Hospitals · {item.labs} NABL Hubs
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                {item.delivery} · {item.trauma24x7 ? '24x7 ER Dispatch' : 'Standard Hours'}
              </p>
            </div>
          ))}
        </div>
      </DedicatedPageShell>
    );
  }

  // 12. BROWSE ALL STORES & HOSPITALS
  if (pageKey === 'browse-stores') {
    const q = searchQuery.trim().toLowerCase();
    const types = ['All', 'Accredited Hospital', 'Licensed Pharmacy Store'];
    const filtered = STORES_AND_HOSPITALS.filter((s) => {
      const matchType = selectedFilter === 'All' || s.type === selectedFilter;
      const matchQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q);
      return matchType && matchQuery;
    });

    return (
      <DedicatedPageShell
        sectionLabel="Need Help · Pharmacy & Hospital Directory"
        title="Browse All Verified Pharmacy Stores & Partner Hospitals"
        subtitle="Inspect licensed retail pharmacies and accredited multi-specialty hospitals participating in the Smart Health Network."
        onBack={onBack}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {types.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSelectedFilter(t)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  selectedFilter === t
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hospital, pharmacy, or city..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((s) => (
            <div
              key={s.name}
              className="p-5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1.5"
            >
              <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                {s.type} · {s.city}
              </p>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{s.name}</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">{s.address}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {s.hours} · {s.verified}
              </p>
            </div>
          ))}
        </div>
      </DedicatedPageShell>
    );
  }

  // 13. FAQS (Dedicated Standalone Page)
  if (pageKey === 'faqs') {
    return (
      <DedicatedPageShell
        sectionLabel="Need Help · Frequently Asked Questions"
        title="Smart Health Knowledge Base & FAQs"
        subtitle="Find clear answers on OPD consultations, emergency SOS dispatch, IoT health telemetry kits, registration verification, and privacy protections."
        onBack={onBack}
      >
        <div className="-mx-2 sm:-mx-4">
          <ExpandableFaqSection
            isStrictAdmin={isStrictAdmin}
            adminEmail={adminEmail}
          />
        </div>
      </DedicatedPageShell>
    );
  }

  // 14. EDITORIAL POLICY (LIVE CMS-DRIVEN)
  if (pageKey === 'editorial-policy') {
    const policy = siteConfig.policies['editorial-policy'];
    return (
      <DedicatedPageShell
        sectionLabel={policy.sectionLabel}
        title={policy.title}
        subtitle={policy.subtitle}
        updatedDate={policy.effectiveDate}
        onBack={onBack}
      >
        <div className="space-y-6 text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
          {policy.sections.map((sec, idx) => (
            <section key={`${sec.heading}-${idx}`} className="space-y-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {sec.heading}
              </h2>
              <p className="whitespace-pre-line">{sec.body}</p>
            </section>
          ))}
          <p className="text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
            Editorial Desk:{' '}
            <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
              {siteConfig.contact.careDeskEmail}
            </span>
          </p>
        </div>
      </DedicatedPageShell>
    );
  }

  // 15. VULNERABILITY DISCLOSURE POLICY (LIVE CMS-DRIVEN + DISCLOSURE FORM)
  if (pageKey === 'vulnerability-disclosure') {
    const policy = siteConfig.policies['vulnerability-disclosure'];
    return (
      <DedicatedPageShell
        sectionLabel={policy.sectionLabel}
        title={policy.title}
        subtitle={policy.subtitle}
        updatedDate={policy.effectiveDate}
        onBack={onBack}
      >
        <div className="space-y-6 text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
          {policy.sections.map((sec, idx) => (
            <section key={`${sec.heading}-${idx}`} className="space-y-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {sec.heading}
              </h2>
              <p className="whitespace-pre-line">{sec.body}</p>
            </section>
          ))}

          <section className="p-5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Submit a Security Disclosure Report
            </h2>
            {formSubmitted ? (
              <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Security report logged. Our Security Response Team will acknowledge {formEmail} within 24 hours.
                </span>
                <button type="button" onClick={resetForm} className="underline font-bold cursor-pointer shrink-0">
                  Submit Another
                </button>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Researcher Name / Handle *</label>
                  <input type="text" required value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Your name or handle" className="w-full px-3 py-2 rounded-lg" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Contact Email *</label>
                  <input type="email" required value={formEmail} onChange={(e) => setFormEmail(e.target.value)} placeholder="researcher@example.com" className="w-full px-3 py-2 rounded-lg" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Affected Endpoint or Component</label>
                  <input type="text" value={formOrg} onChange={(e) => setFormOrg(e.target.value)} placeholder="e.g., /api/auth/..., Patient Portal" className="w-full px-3 py-2 rounded-lg" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Technical Summary &amp; Reproduction Steps</label>
                  <textarea rows={3} value={formMessage} onChange={(e) => setFormMessage(e.target.value)} placeholder="Describe the issue and proof of concept without including real user PHI..." className="w-full px-3 py-2 rounded-lg" />
                </div>
                <div className="sm:col-span-2">
                  <button type="submit" className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer">
                    Send Confidential Security Report
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </DedicatedPageShell>
    );
  }

  // 16. DECLARATION ON DARK PATTERN (LIVE CMS-DRIVEN)
  if (pageKey === 'dark-pattern-declaration') {
    const policy = siteConfig.policies['dark-pattern-declaration'];
    return (
      <DedicatedPageShell
        sectionLabel={policy.sectionLabel}
        title={policy.title}
        subtitle={policy.subtitle}
        updatedDate={policy.effectiveDate}
        onBack={onBack}
      >
        <div className="space-y-5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
            {policy.sections.map((sec, idx) => (
              <div key={`${sec.heading}-${idx}`} className="p-4 space-y-1">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{sec.heading}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 whitespace-pre-line">{sec.body}</p>
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400">
            If you observe any interface pattern that feels misleading or unclear, please notify our Consumer Compliance Officer at{' '}
            <span className="font-mono font-semibold">{siteConfig.contact.careDeskEmail}</span>.
          </p>
        </div>
      </DedicatedPageShell>
    );
  }

  // 17. CUSTOMER SUPPORT POLICY (LIVE CMS-DRIVEN + LIVE CONTACT DETAILS)
  if (pageKey === 'customer-support-policy') {
    const policy = siteConfig.policies['customer-support-policy'];
    return (
      <DedicatedPageShell
        sectionLabel={policy.sectionLabel}
        title={policy.title}
        subtitle={policy.subtitle}
        updatedDate={policy.effectiveDate}
        onBack={onBack}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1.5">
            <PhoneCall className="w-4 h-4 text-rose-600" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {siteConfig.contact.supportBannerTitle}
            </h2>
            <p className="text-slate-600 dark:text-slate-400">
              Immediate clinical escalation via Hotline{' '}
              <span className="font-mono font-bold">{siteConfig.contact.emergencyHotline}</span>{' '}
              or the portal Emergency SOS button.
            </p>
          </div>
          <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1.5">
            <Mail className="w-4 h-4 text-teal-700" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Care Desk &amp; Account Support</h2>
            <p className="text-slate-600 dark:text-slate-400">
              Email <span className="font-mono font-semibold">{siteConfig.contact.careDeskEmail}</span> · First response within 4 business hours.
            </p>
          </div>
          <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1.5">
            <Scale className="w-4 h-4 text-slate-700 dark:text-slate-300" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Registered Office</h2>
            <p className="text-slate-600 dark:text-slate-400">
              {siteConfig.contact.officeAddress}
            </p>
          </div>
        </div>

        <div className="space-y-5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
          {policy.sections.map((sec, idx) => (
            <section key={`${sec.heading}-${idx}`} className="space-y-1.5">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">{sec.heading}</h2>
              <p className="whitespace-pre-line">{sec.body}</p>
            </section>
          ))}
        </div>

        <div className="p-5 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Need immediate assistance with an appointment, medicine order, or account?
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Open our live support form to send a direct message to our Care Support Team right now.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenContact}
            className="px-4 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            Open Contact Support
          </button>
        </div>
      </DedicatedPageShell>
    );
  }

  // 18. RETURN POLICY (LIVE CMS-DRIVEN)
  if (pageKey === 'return-policy') {
    const policy = siteConfig.policies['return-policy'];
    return (
      <DedicatedPageShell
        sectionLabel={policy.sectionLabel}
        title={policy.title}
        subtitle={policy.subtitle}
        updatedDate={policy.effectiveDate}
        onBack={onBack}
      >
        <div className="space-y-6 text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
          {policy.sections.map((sec, idx) => (
            <section key={`${sec.heading}-${idx}`} className="space-y-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {sec.heading}
              </h2>
              <p className="whitespace-pre-line">{sec.body}</p>
            </section>
          ))}
        </div>
      </DedicatedPageShell>
    );
  }

  // 19. SMART HEALTH CARE POLICY (LIVE CMS-DRIVEN)
  if (pageKey === 'smart-care-policy') {
    const policy = siteConfig.policies['smart-care-policy'];
    return (
      <DedicatedPageShell
        sectionLabel={policy.sectionLabel}
        title={policy.title}
        subtitle={policy.subtitle}
        updatedDate={policy.effectiveDate}
        onBack={onBack}
      >
        <div className="space-y-6 text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
          {policy.sections.map((sec, idx) => (
            <section key={`${sec.heading}-${idx}`} className="space-y-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {sec.heading}
              </h2>
              <p className="whitespace-pre-line">{sec.body}</p>
            </section>
          ))}
        </div>
      </DedicatedPageShell>
    );
  }

  // 20. COMMUNITY & SOCIAL CHANNELS (LIVE CMS-DRIVEN + INLINE ADMIN EDITOR)
  return (
    <DedicatedPageShell
      sectionLabel="Community · Follow Smart Health"
      title="Official Smart Health Social & Awareness Channels"
      subtitle="Stay connected with physician Q&A sessions, road accident prevention campaigns, seasonal health advisories, and platform updates."
      onBack={onBack}
    >
      {isStrictAdmin && (
        <div className="p-4 sm:p-5 rounded-lg border border-teal-200 dark:border-teal-800 bg-teal-50/60 dark:bg-teal-950/30 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Share2 className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                <span>Admin Social Media Links Control</span>
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Edit Instagram, Facebook, YouTube, Twitter / X, or add custom social links. Updates appear immediately in the website Footer and here.
              </p>
            </div>
            {!isEditingSocials ? (
              <button
                type="button"
                onClick={openInlineSocialEditor}
                className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Social Media Links</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSocialDraft((prev) => ({
                      ...prev,
                      customSocials: [
                        {
                          id: `social-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                          name: 'LinkedIn',
                          handle: '@smarthealth-official',
                          url: 'https://linkedin.com/company/smarthealth',
                          focus: 'Healthcare partnerships, clinical careers, and hospital network updates.',
                          enabled: true,
                        } as CustomSocialLink,
                        ...(prev.customSocials || []),
                      ],
                    }));
                    setSocialSaveStatus({
                      type: 'success',
                      text: 'New custom social link added below — fill in your details and click "Save & Publish Links".',
                    });
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Link</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingSocials(false)}
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Close Editor
                </button>
                <button
                  type="button"
                  disabled={savingSocials}
                  onClick={handleInlineSocialSave}
                  className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingSocials ? 'Publishing...' : 'Save & Publish Links'}</span>
                </button>
              </div>
            )}
          </div>

          {socialSaveStatus && (
            <div
              className={`p-3 rounded-lg text-xs font-medium border ${
                socialSaveStatus.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
              }`}
            >
              {socialSaveStatus.text}
            </div>
          )}

          {isEditingSocials && (
            <div className="space-y-4 pt-2 border-t border-teal-200/80 dark:border-teal-800/70">
              {(socialDraft.customSocials?.length || 0) > 0 && (
                <div className="space-y-2.5 pb-3 border-b border-teal-200/70 dark:border-teal-800/70">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Additional Custom Links ({socialDraft.customSocials.length})
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    {socialDraft.customSocials.map((item, idx) => (
                      <div
                        key={item.id || idx}
                        className="p-3.5 rounded-lg bg-white dark:bg-slate-900 border border-teal-400/70 dark:border-teal-700 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 dark:text-slate-100">
                            {item.name || 'Custom Channel'}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setSocialDraft((prev) => ({
                                ...prev,
                                customSocials: prev.customSocials.filter((_, i) => i !== idx),
                              }))
                            }
                            className="text-rose-600 hover:text-rose-700 inline-flex items-center gap-1 font-semibold cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) =>
                              setSocialDraft((prev) => {
                                const next = [...prev.customSocials];
                                next[idx] = { ...next[idx], name: e.target.value };
                                return { ...prev, customSocials: next };
                              })
                            }
                            placeholder="Platform (e.g. LinkedIn)"
                            className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                          />
                          <input
                            type="text"
                            value={item.handle}
                            onChange={(e) =>
                              setSocialDraft((prev) => {
                                const next = [...prev.customSocials];
                                next[idx] = { ...next[idx], handle: e.target.value };
                                return { ...prev, customSocials: next };
                              })
                            }
                            placeholder="@handle"
                            className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                          />
                        </div>
                        <input
                          type="url"
                          value={item.url}
                          onChange={(e) =>
                            setSocialDraft((prev) => {
                              const next = [...prev.customSocials];
                              next[idx] = { ...next[idx], url: e.target.value };
                              return { ...prev, customSocials: next };
                            })
                          }
                          placeholder="https://..."
                          className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-[11px]"
                        />
                        <textarea
                          rows={2}
                          value={item.focus}
                          onChange={(e) =>
                            setSocialDraft((prev) => {
                              const next = [...prev.customSocials];
                              next[idx] = { ...next[idx], focus: e.target.value };
                              return { ...prev, customSocials: next };
                            })
                          }
                          placeholder="Channel description..."
                          className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {SOCIAL_ORDER.map((socialKey) => {
                  const account = socialDraft.socials[socialKey];
                  const isUrlInvalid = account.url.trim().length > 0 && !sanitizeExternalUrl(account.url);
                  return (
                    <div
                      key={socialKey}
                      className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900 dark:text-slate-100">{account.name}</span>
                        <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={account.enabled !== false}
                            onChange={(e) =>
                              setSocialDraft((prev) => ({
                                ...prev,
                                socials: {
                                  ...prev.socials,
                                  [socialKey]: { ...prev.socials[socialKey], enabled: e.target.checked },
                                },
                              }))
                            }
                            className="rounded border-slate-300 text-teal-700"
                          />
                          <span>Show in Footer</span>
                        </label>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={account.name}
                          onChange={(e) =>
                            setSocialDraft((prev) => ({
                              ...prev,
                              socials: {
                                ...prev.socials,
                                [socialKey]: { ...prev.socials[socialKey], name: e.target.value },
                              },
                            }))
                          }
                          placeholder="Platform name"
                          className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                        />
                        <input
                          type="text"
                          value={account.handle}
                          onChange={(e) =>
                            setSocialDraft((prev) => ({
                              ...prev,
                              socials: {
                                ...prev.socials,
                                [socialKey]: { ...prev.socials[socialKey], handle: e.target.value },
                              },
                            }))
                          }
                          placeholder="@handle"
                          className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                        />
                      </div>
                      <div>
                        <input
                          type="url"
                          value={account.url}
                          onChange={(e) =>
                            setSocialDraft((prev) => ({
                              ...prev,
                              socials: {
                                ...prev.socials,
                                [socialKey]: { ...prev.socials[socialKey], url: e.target.value },
                              },
                            }))
                          }
                          placeholder="https://..."
                          className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-[11px]"
                        />
                        {isUrlInvalid && (
                          <p className="text-[11px] text-rose-600 mt-1">Enter a valid http:// or https:// URL.</p>
                        )}
                      </div>
                      <textarea
                        rows={2}
                        value={account.focus}
                        onChange={(e) =>
                          setSocialDraft((prev) => ({
                            ...prev,
                            socials: {
                              ...prev.socials,
                              [socialKey]: { ...prev.socials[socialKey], focus: e.target.value },
                            },
                          }))
                        }
                        placeholder="Channel description..."
                        className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {SOCIAL_ORDER.filter((socialKey) => siteConfig.socials[socialKey]?.enabled !== false).map(
          (socialKey) => {
            const channel = siteConfig.socials[socialKey];
            const safeUrl = sanitizeExternalUrl(channel.url);
            return (
              <div
                key={socialKey}
                className="p-5 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {channel.name}{' '}
                    {channel.handle && (
                      <span className="font-mono text-xs font-medium text-teal-700 dark:text-teal-400">
                        · {channel.handle}
                      </span>
                    )}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {channel.focus}
                  </p>
                </div>
                {safeUrl && (
                  <div>
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline underline-offset-4"
                    >
                      <span>Visit Official {channel.name}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>
            );
          }
        )}

        {(siteConfig.customSocials || [])
          .filter((channel) => channel.enabled !== false)
          .map((channel) => {
            const safeUrl = sanitizeExternalUrl(channel.url);
            return (
              <div
                key={channel.id}
                className="p-5 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {channel.name}{' '}
                    {channel.handle && (
                      <span className="font-mono text-xs font-medium text-teal-700 dark:text-teal-400">
                        · {channel.handle}
                      </span>
                    )}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {channel.focus}
                  </p>
                </div>
                {safeUrl && (
                  <div>
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline underline-offset-4"
                    >
                      <span>Visit Official {channel.name}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>
            );
          })}
      </div>

      <div className="p-5 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Have a question for our clinical community team?
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Reach out directly via {siteConfig.contact.careDeskEmail} or explore our physician-reviewed health blog.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('blog')}
            className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Read Health Blog
          </button>
          <button
            type="button"
            onClick={onOpenContact}
            className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer"
          >
            Contact Support
          </button>
        </div>
      </div>
    </DedicatedPageShell>
  );
};
