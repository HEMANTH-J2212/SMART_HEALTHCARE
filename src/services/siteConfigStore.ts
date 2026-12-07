import { useEffect, useState } from 'react';
import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, smartHealthDb } from './firebaseAuth';
import { OperationType, reportFirestoreDiagnostic } from './firestoreErrorHandler';

export type PolicyKey =
  | 'editorial-policy'
  | 'privacy'
  | 'vulnerability-disclosure'
  | 'terms'
  | 'dark-pattern-declaration'
  | 'customer-support-policy'
  | 'return-policy'
  | 'smart-care-policy';

export type SocialKey = 'instagram' | 'facebook' | 'youtube' | 'twitter';

export type ServiceKey =
  | 'order-medicine'
  | 'healthcare-products'
  | 'lab-tests'
  | 'collection-centres';

export interface PolicySection {
  heading: string;
  body: string;
}

export interface PolicyDocumentConfig {
  footerLabel: string;
  sectionLabel: string;
  title: string;
  subtitle: string;
  effectiveDate: string;
  sections: PolicySection[];
}

export interface SocialAccountConfig {
  name: string;
  handle: string;
  url: string;
  focus: string;
  enabled?: boolean;
}

export interface CustomSocialLink {
  id: string;
  name: string;
  handle: string;
  url: string;
  focus: string;
  enabled: boolean;
}

export interface SiteContactConfig {
  careDeskEmail: string;
  emergencyHotline: string;
  officeAddress: string;
  supportBannerTitle: string;
}

export interface ServiceStepItem {
  title: string;
  description: string;
}

export interface MedicineCatalogItem {
  name: string;
  molecule: string;
  category: string;
  rx: boolean;
  price: string;
  pack: string;
}

export interface HealthcareProductItem {
  name: string;
  category: string;
  price: string;
  detail: string;
}

export interface LabTestPackageItem {
  name: string;
  category: string;
  fasting: string;
  reportTime: string;
  price: string;
  includes: string;
}

export interface CollectionCentreItem {
  name: string;
  city: string;
  pincode: string;
  address: string;
  hours: string;
  homePickup: boolean;
  phone: string;
}

export interface SiteServicesConfig {
  'order-medicine': {
    footerLabel: string;
    sectionLabel: string;
    title: string;
    subtitle: string;
    steps: ServiceStepItem[];
    medicines: MedicineCatalogItem[];
  };
  'healthcare-products': {
    footerLabel: string;
    sectionLabel: string;
    title: string;
    subtitle: string;
    products: HealthcareProductItem[];
  };
  'lab-tests': {
    footerLabel: string;
    sectionLabel: string;
    title: string;
    subtitle: string;
    packages: LabTestPackageItem[];
  };
  'collection-centres': {
    footerLabel: string;
    sectionLabel: string;
    title: string;
    subtitle: string;
    centres: CollectionCentreItem[];
  };
}

export interface SiteConfig {
  contact: SiteContactConfig;
  socials: Record<SocialKey, SocialAccountConfig>;
  customSocials: CustomSocialLink[];
  policies: Record<PolicyKey, PolicyDocumentConfig>;
  services: SiteServicesConfig;
  updatedAt: string;
  updatedBy?: string;
}

export const POLICY_ORDER: PolicyKey[] = [
  'editorial-policy',
  'privacy',
  'vulnerability-disclosure',
  'terms',
  'dark-pattern-declaration',
  'customer-support-policy',
  'return-policy',
  'smart-care-policy',
];

export const SOCIAL_ORDER: SocialKey[] = ['instagram', 'facebook', 'youtube', 'twitter'];

export const SERVICE_ORDER: ServiceKey[] = [
  'order-medicine',
  'healthcare-products',
  'lab-tests',
  'collection-centres',
];

const LOCAL_STORAGE_KEY = 'smarthealth_site_config_v1';
const SITE_CONFIG_EVENT = 'smarthealth-site-config-updated';

/**
 * Safely validates and normalizes user-configured social or external URLs.
 * Only http:// and https:// URLs are permitted; javascript:, data:, vbscript:, etc. are rejected.
 */
export function sanitizeExternalUrl(raw?: string | null): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';

  // Block dangerous URI schemes explicitly before parsing
  if (/^(javascript|data|vbscript|file|blob):/i.test(trimmed)) {
    return '';
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    return parsed.toString();
  } catch {
    return '';
  }
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  contact: {
    careDeskEmail: 'aivirtualcare@gmail.com',
    emergencyHotline: '1-800-555-9111',
    officeAddress: 'Jubilee Hills Medical Enclave, Road No. 36, Hyderabad, Telangana 500033',
    supportBannerTitle: '24x7 Clinical & Trauma Support',
  },
  socials: {
    instagram: {
      name: 'Instagram',
      handle: '@smarthealth.network',
      url: 'https://instagram.com/smarthealth.network',
      focus: 'Daily preventive cardiology tips, nutrition infographics, and live doctor reels.',
      enabled: true,
    },
    facebook: {
      name: 'Facebook',
      handle: 'Smart Health Clinical Network',
      url: 'https://facebook.com/smarthealthclinicalnetwork',
      focus: 'Community health camp schedules, blood donation drives, and family caregiver support.',
      enabled: true,
    },
    youtube: {
      name: 'YouTube',
      handle: 'Smart Health Care & Safety',
      url: 'https://youtube.com/@smarthealthcaresafety',
      focus: 'Step-by-step IoT kit setup tutorials, CPR awareness videos, and specialist medical explainers.',
      enabled: true,
    },
    twitter: {
      name: 'Twitter / X',
      handle: '@SmartHealthCareIN',
      url: 'https://x.com/SmartHealthCareIN',
      focus: 'Public health advisories, highway safety alerts, and real-time service announcements.',
      enabled: true,
    },
  },
  customSocials: [],
  policies: {
    'editorial-policy': {
      footerLabel: 'Editorial Policy',
      sectionLabel: 'Policy Info · Medical Integrity',
      title: 'Editorial & Clinical Content Review Policy',
      subtitle:
        'How Smart Health researches, reviews, updates, and governs every medical article, medicine monograph, and preventive health guide published on our platform.',
      effectiveDate: 'November 10, 2026',
      sections: [
        {
          heading: '1. Medical Peer Review & Authorship Standards',
          body: 'All clinical guides, disease overviews, medicine salt summaries, and diagnostic test descriptions are authored or reviewed by qualified healthcare professionals holding valid registration with the National Medical Commission (NMC) or Pharmacy Council of India (PCI).',
        },
        {
          heading: '2. Evidence-Based Sourcing',
          body: 'Our editorial board relies strictly on peer-reviewed medical journals, World Health Organization (WHO) guidelines, ICMR clinical consensus documents, and official pharmacopoeia monographs. Unverified home remedies and promotional claims are prohibited.',
        },
        {
          heading: '3. Editorial Independence & Conflict-of-Interest Disclosure',
          body: 'Commercial sponsorships, pharmaceutical manufacturers, and device vendors never influence clinical guidance, dosage warnings, or diagnostic recommendations. Any sponsored awareness material is explicitly separated and clearly labeled.',
        },
        {
          heading: '4. Periodic Review & Corrections',
          body: 'Published health content undergoes scheduled clinical review every 12 months—or immediately upon regulatory updates from CDSCO, NMC, or public health authorities. To flag a clinical inaccuracy, email our Editorial Desk.',
        },
      ],
    },
    privacy: {
      footerLabel: 'Privacy Policy',
      sectionLabel: 'Statutory Clinical Data Protection',
      title: 'Patient & Provider Privacy Notice',
      subtitle: 'Regulatory Compliance: DISHA, ABDM & ISO/IEC 27001',
      effectiveDate: 'November 8, 2026',
      sections: [
        {
          heading: '1. Protected Health Information (PHI) Collection',
          body: 'Smart Health Management & Accident Prevention System collects only the clinical, identity, and biometric telemetry information necessary to provide medical consultations, continuous vital sign monitoring, and emergency trauma response. This includes verified name, contact details, government identity reference, physician NMC registration credentials, hospital establishment licenses, and real-time vital readings (SpO2, heart rate, blood pressure, ECG, and driver alertness data).',
        },
        {
          heading: '2. Strict Access Control & Confidentiality',
          body: 'Your health records are accessible strictly to you and the licensed physicians or emergency medical facilities directly involved in your care. Administrative directory oversight is restricted exclusively to authorized organizational compliance officers.',
        },
        {
          heading: '3. Document Security & Private Storage',
          body: 'Uploaded identity cards, diagnostic reports, and medical licenses are verified for safe file formats (PDF, JPG, PNG, WEBP up to 5 MB) and stored in private, access-controlled storage buckets with public listing disabled.',
        },
        {
          heading: '4. Zero Commercial Sale of Health Data',
          body: 'Our organization strictly never sells, leases, or shares patient medical records, prescriptions, or biometric telemetry with third-party advertisers, marketing agencies, or data brokers.',
        },
        {
          heading: '5. Session Cookies & Preferences',
          body: 'We use essential session cookies to keep your clinical workspace signed in and remember your accessibility preferences (such as Light or Dark display mode). You can manage your cookie preferences at any time from the footer.',
        },
        {
          heading: '6. Patient Rights to Inspect, Export & Delete',
          body: 'Patients hold the unconditional right to inspect their longitudinal health record, print clinical summaries and prescriptions, revoke provider consent, or request permanent account deletion through our Clinical Privacy Desk.',
        },
      ],
    },
    'vulnerability-disclosure': {
      footerLabel: 'Vulnerability Disclosure Policy',
      sectionLabel: 'Policy Info · Security Governance',
      title: 'Vulnerability Disclosure Policy (VDP)',
      subtitle:
        'We welcome responsible security researchers who help protect patient health records, hospital portals, and real-time emergency telemetry infrastructure.',
      effectiveDate: 'November 10, 2026',
      sections: [
        {
          heading: '1. Scope & Safe Harbor',
          body: 'Good-faith security research conducted against Smart Health web portals, APIs, and authentication workflows is authorized under this policy provided researchers avoid accessing, modifying, or exfiltrating real patient medical data, disrupting emergency SOS availability, or running destructive denial-of-service traffic.',
        },
        {
          heading: '2. Response & Remediation Commitments',
          body: 'We commit to acknowledging every vulnerability report within 24 hours, completing initial triage and severity classification within 3 business days, and maintaining a coordinated remediation timeline before any public technical disclosure.',
        },
      ],
    },
    terms: {
      footerLabel: 'Terms and Conditions',
      sectionLabel: 'Healthcare Customer Agreement & Terms of Service',
      title: 'Healthcare Customer Agreement & Terms of Use',
      subtitle: 'Governed under NMC Telemedicine Practice Guidelines & Clinical Establishments Act',
      effectiveDate: 'November 8, 2026',
      sections: [
        {
          heading: '1. Patient, Physician & Hospital Eligibility',
          body: 'By creating an account, Patients confirm that their identity and emergency contact information are accurate. Physicians warrant active registration with the National Medical Commission (NMC) or respective State Medical Council. Hospitals warrant valid registration under the Clinical Establishments Act and agree to institutional credential verification prior to activation.',
        },
        {
          heading: '2. Emergency SOS & Ambulance Dispatch Protocol',
          body: 'The Emergency Voice Trigger and automated IoT vital anomaly alerts transmit live GPS coordinates and recent biometric readings to your designated hospital emergency room and next-of-kin contacts. Users agree not to initiate false emergency dispatches. In acute life-threatening situations, users should also contact national emergency response services (108 / 112 / 911).',
        },
        {
          heading: '3. Telemedicine Consultations & Digital Prescriptions',
          body: 'Outpatient (OPD) video and in-clinic consultations scheduled through the platform follow the NMC Telemedicine Practice Guidelines. Treating physicians retain full clinical responsibility for diagnosis, examination, and electronic prescription issuance.',
        },
        {
          heading: '4. Transparent Consultation & Diagnostic Economics',
          body: 'All outpatient consultation fees, follow-up rates, and hospital diagnostic charges are published transparently prior to booking. Primary care triage is prioritized for common symptoms to ensure accessible, cost-effective patient care.',
        },
        {
          heading: '5. Wearable IoT & Driver Safety Sensor Usage',
          body: 'Connected pulse oximeters, ECG patches, blood pressure monitors, and vehicle drowsiness sensors provide continuous supportive telemetry. Hardware kits must be used in accordance with clinical operating instructions and do not replace physical examination by a physician.',
        },
        {
          heading: '6. Account Security & Acceptable Use',
          body: 'Users are responsible for safeguarding their account password, OTP codes, and personal Passkeys. Unauthorized access attempts, automated scraping, or submission of falsified medical credentials will result in immediate account suspension.',
        },
      ],
    },
    'dark-pattern-declaration': {
      footerLabel: 'Declaration on Dark Pattern',
      sectionLabel: 'Policy Info · Consumer Protection Compliance',
      title: 'Declaration on Prevention & Regulation of Dark Patterns',
      subtitle:
        'Smart Health Management & Accident Prevention System affirms full commitment to transparent, ethical user interfaces in accordance with Consumer Protection (Dark Patterns) Guidelines.',
      effectiveDate: 'November 10, 2026',
      sections: [
        {
          heading: 'No Basket Sneaking',
          body: 'We never pre-add paid memberships, donations, lab add-ons, or insurance charges to your cart without explicit opt-in selection.',
        },
        {
          heading: 'No Drip Pricing or Hidden Fees',
          body: 'Consultation fees, medicine MRP, diagnostic charges, and delivery fees are itemized upfront before payment confirmation.',
        },
        {
          heading: 'No False Urgency or Artificial Scarcity',
          body: 'Stock counts, doctor slot availability, and hospital ICU bed metrics reflect real-time operational data—never fabricated countdown timers.',
        },
        {
          heading: 'No Subscription Traps',
          body: 'Canceling a recurring care plan or opting out of non-essential cookies and notifications is just as direct as opting in.',
        },
        {
          heading: 'No Confirm-Shaming or Forced Actions',
          body: 'Declining optional features uses neutral, respectful labels without guilt-inducing copy or obscured close controls.',
        },
      ],
    },
    'customer-support-policy': {
      footerLabel: 'Customer Support Policy',
      sectionLabel: 'Policy Info · Patient & Partner Assistance',
      title: 'Customer Support & Grievance Redressal Policy',
      subtitle:
        'Dedicated multi-channel assistance for patients, doctors, and partner hospitals with clear response timelines and statutory grievance escalation.',
      effectiveDate: 'November 10, 2026',
      sections: [
        {
          heading: '24x7 Emergency & Trauma Desk',
          body: 'Immediate clinical escalation via our Emergency Hotline or the portal Emergency SOS button with live location and vital sign handoff.',
        },
        {
          heading: 'Order & Account Support',
          body: 'Reach our Care Desk by email for appointment, pharmacy, or account assistance. First response is delivered within 4 business hours, with full resolution targeted within 48 hours.',
        },
        {
          heading: 'Grievance Officer Escalation',
          body: 'Formal grievances are acknowledged within 24 hours and resolved within 15 days in accordance with e-Commerce & Information Technology Rules.',
        },
      ],
    },
    'return-policy': {
      footerLabel: 'Return Policy',
      sectionLabel: 'Policy Info · Returns, Cancellations & Refunds',
      title: 'Return, Replacement & Refund Policy',
      subtitle:
        'Clear, fair eligibility criteria for prescription medicines, healthcare devices, IoT telemetry kits, and diagnostic test bookings.',
      effectiveDate: 'November 10, 2026',
      sections: [
        {
          heading: '1. Medicines & Pharmacy Orders',
          body: 'Unopened, intact medicine strips in original manufacturer packaging are eligible for return within 7 days of delivery if delivered damaged, expired, near-expiry (< 90 days remaining), or mismatched against the verified prescription. Cold-chain items (such as insulin, vaccines, and injections) are non-returnable unless damaged or temperature-compromised at delivery.',
        },
        {
          heading: '2. IoT Health Kits & Medical Devices',
          body: 'Wearable telemetry kits, blood pressure monitors, oximeters, and driver safety pods carry a 10-day replacement window for hardware defects or missing accessories, alongside standard 1-year manufacturer warranty support.',
        },
        {
          heading: '3. Lab Test & OPD Cancellations',
          body: 'Diagnostic home-collection bookings and OPD slots can be rescheduled or canceled for a 100% refund up to 2 hours prior to the scheduled phlebotomist visit or consultation time.',
        },
        {
          heading: '4. Refund Settlement Timelines',
          body: 'Approved refunds are credited back to the original UPI, debit/credit card, or net-banking source within 5 to 7 business days following quality inspection.',
        },
      ],
    },
    'smart-care-policy': {
      footerLabel: 'Smart Health Care Policy',
      sectionLabel: 'Policy Info · Care Plan & Savings Program',
      title: 'Smart Health Care Plus & Transparent Pricing Policy',
      subtitle:
        'Governing rules for member savings, preventive lab discounts, priority teleconsultation scheduling, and IoT monitoring plans.',
      effectiveDate: 'November 10, 2026',
      sections: [
        {
          heading: '1. Member Benefits & Eligibility',
          body: 'Registered Smart Health patients can opt into Care Plus benefits including priority OPD booking, discounted NABL diagnostic panels, free home sample pickup on eligible orders, and extended telemetry storage for family caregivers.',
        },
        {
          heading: '2. Genuine Pricing & Statutory MRP Compliance',
          body: 'Every medicine and healthcare device is billed strictly at or below the printed Maximum Retail Price (MRP) regulated under the Drug Price Control Order (DPCO). Any promotional savings are displayed transparently with full GST invoice breakdown.',
        },
        {
          heading: '3. No Auto-Renewal Without Consent',
          body: 'Care plans never auto-renew silently. Members receive advance email notice prior to expiry and may cancel or modify benefits at any time without penalty.',
        },
      ],
    },
  },
  services: {
    'order-medicine': {
      footerLabel: 'Order Medicine',
      sectionLabel: 'Our Services · Online Pharmacy',
      title: 'Order Verified Medicines with Prescription Screening',
      subtitle:
        'Every prescription medicine order is reviewed by a registered pharmacist and dispensed from licensed partner pharmacies with batch and expiry traceability.',
      steps: [
        {
          title: '01. Upload or Link Prescription',
          description:
            'Use digital prescriptions issued by your Smart Health doctor or upload a valid physician prescription.',
        },
        {
          title: '02. Pharmacist Verification',
          description:
            'A licensed pharmacist validates dosage, salt interactions, and refill eligibility before packing.',
        },
        {
          title: '03. Tamper-Evident Delivery',
          description:
            'Same-day and cold-chain doorstep delivery with GST invoice and real-time order tracking.',
        },
      ],
      medicines: [
        { name: 'Paracetamol 650mg Tablet', molecule: 'Paracetamol (Acetaminophen)', category: 'Fever & Pain Relief', rx: false, price: '₹32', pack: 'Strip of 15 tablets' },
        { name: 'Metformin 500mg SR Tablet', molecule: 'Metformin Hydrochloride', category: 'Diabetes Care', rx: true, price: '₹58', pack: 'Strip of 20 tablets' },
        { name: 'Atorvastatin 10mg Tablet', molecule: 'Atorvastatin Calcium', category: 'Cardiac & Cholesterol', rx: true, price: '₹74', pack: 'Strip of 15 tablets' },
        { name: 'Amlodipine 5mg Tablet', molecule: 'Amlodipine Besylate', category: 'Blood Pressure', rx: true, price: '₹46', pack: 'Strip of 15 tablets' },
        { name: 'Telmisartan 40mg Tablet', molecule: 'Telmisartan', category: 'Blood Pressure', rx: true, price: '₹118', pack: 'Strip of 15 tablets' },
        { name: 'Pantoprazole 40mg Gastro-Resistant', molecule: 'Pantoprazole Sodium', category: 'Gastro & Acidity', rx: true, price: '₹95', pack: 'Strip of 15 tablets' },
        { name: 'Azithromycin 500mg Tablet', molecule: 'Azithromycin', category: 'Antibiotic', rx: true, price: '₹119', pack: 'Strip of 5 tablets' },
        { name: 'Cetirizine 10mg Tablet', molecule: 'Cetirizine Dihydrochloride', category: 'Allergy Relief', rx: false, price: '₹24', pack: 'Strip of 10 tablets' },
        { name: 'Levothyroxine 50mcg Tablet', molecule: 'Levothyroxine Sodium', category: 'Thyroid Care', rx: true, price: '₹142', pack: 'Bottle of 100 tablets' },
        { name: 'Cholecalciferol 60,000 IU Capsule', molecule: 'Vitamin D3', category: 'Vitamins & Supplements', rx: false, price: '₹135', pack: 'Strip of 4 softgels' },
        { name: 'ORS Electrolyte Powder (WHO Formula)', molecule: 'Sodium Chloride + Potassium + Dextrose', category: 'Hydration & Recovery', rx: false, price: '₹22', pack: '21.8g sachet' },
        { name: 'Salbutamol 100mcg Inhaler', molecule: 'Salbutamol Sulphate', category: 'Respiratory Care', rx: true, price: '₹165', pack: '200 metered doses' },
      ],
    },
    'healthcare-products': {
      footerLabel: 'Healthcare Products',
      sectionLabel: 'Our Services · Medical Devices & IoT Kits',
      title: 'Certified Healthcare Products & Wearable Telemetry Kits',
      subtitle:
        'Clinically calibrated home diagnostics, wearable vital sign monitors, and in-vehicle driver safety hardware shipped directly from authorized warehouses.',
      products: [
        { name: 'Smart Health Wearable IoT Vital Telemetry Kit', category: 'IoT Monitoring', price: '₹4,999', detail: 'Continuous Heart Rate, SpO2, Skin Temp & SOS cloud sync via USB / BLE.' },
        { name: 'Driver VitalGuard Accident Prevention Sensor Pod', category: 'Road Safety IoT', price: '₹6,499', detail: 'Steering pulse telemetry, drowsiness alert buzzer, alcohol vapor & G-force crash SOS.' },
        { name: 'Digital Automatic Upper-Arm BP Monitor', category: 'Cardiac Devices', price: '₹1,899', detail: 'Clinically validated oscillometric cuff with irregular heartbeat indicator and 90-reading memory.' },
        { name: 'Fingertip Pulse Oximeter (SpO2 & PR)', category: 'Respiratory Devices', price: '₹949', detail: 'OLED dual-color display with perfusion index readout and clinical low-SpO2 beep.' },
        { name: 'Smart Blood Glucose Monitor + 50 Test Strips', category: 'Diabetes Devices', price: '₹1,299', detail: '5-second capillary reading with 0.5 uL micro-sample lancet pen and logbook.' },
        { name: 'Compressor Nebulizer Kit (Adult & Pediatric Masks)', category: 'Respiratory Devices', price: '₹1,649', detail: 'Fine aerosol particle delivery for asthma and COPD home inhalation therapy.' },
        { name: 'Infrared Non-Contact Forehead Thermometer', category: 'Home Essentials', price: '₹1,149', detail: '1-second fever screening with tricolor backlight and silent night mode.' },
        { name: 'First-Aid & Highway Trauma Kit (48-Piece)', category: 'Emergency Care', price: '₹899', detail: 'Sterile gauze, tourniquet, antiseptic wipes, thermal blanket, and emergency splint.' },
      ],
    },
    'lab-tests': {
      footerLabel: 'Lab Tests',
      sectionLabel: 'Our Services · NABL Diagnostics',
      title: 'Book NABL-Accredited Lab Tests & Home Sample Collection',
      subtitle:
        'Certified phlebotomists collect barcoded samples at your doorstep with temperature-monitored transport and physician-ready digital reports.',
      packages: [
        { name: 'Comprehensive Full Body Preventive Checkup (78 Parameters)', category: 'Full Body', fasting: '10–12 hrs fasting', reportTime: '24 hours', price: '₹1,499', includes: 'CBC, HbA1c, Fasting Glucose, Lipid Profile, LFT, KFT, Thyroid (T3/T4/TSH), Vitamin D & B12, Urine Routine' },
        { name: 'Cardiac Risk & Lipid Profile Panel', category: 'Heart Health', fasting: '10–12 hrs fasting', reportTime: '18 hours', price: '₹699', includes: 'Total Cholesterol, HDL, LDL, VLDL, Triglycerides, hs-CRP, ApoA1/ApoB Ratio' },
        { name: 'Diabetes Care & HbA1c Monitoring Package', category: 'Diabetes', fasting: '8–10 hrs fasting', reportTime: '12 hours', price: '₹499', includes: 'HbA1c (3-Month Avg), Fasting Blood Sugar, Post-Prandial Sugar, Urine Microalbumin' },
        { name: 'Complete Thyroid Function Profile (TFT)', category: 'Thyroid', fasting: 'No fasting required', reportTime: '16 hours', price: '₹449', includes: 'Total T3, Total T4, Ultra-Sensitive TSH' },
        { name: 'Essential Fever & Infection Panel', category: 'Fever & Acute', fasting: 'No fasting required', reportTime: '12 hours', price: '₹799', includes: 'CBC with ESR, Dengue NS1/IgM, Malaria Antigen, Typhoid Widal, Urine Routine' },
        { name: 'Vitamin & Bone Strength Profile', category: 'Vitamins', fasting: 'No fasting required', reportTime: '24 hours', price: '₹899', includes: '25-OH Vitamin D, Vitamin B12, Serum Calcium, Phosphorus, Iron Studies' },
      ],
    },
    'collection-centres': {
      footerLabel: 'Find Nearest Collection Centre',
      sectionLabel: 'Our Services · Sample Collection Network',
      title: 'Find Nearest Diagnostic Collection Centre',
      subtitle:
        'Locate NABL-accredited walk-in sample collection centres by city or PIN code, or schedule certified home phlebotomy pickup.',
      centres: [
        { name: 'Smart Health Diagnostics — Jubilee Hills Hub', city: 'Hyderabad', pincode: '500033', address: 'Road No. 36, Medical Enclave, Jubilee Hills', hours: '6:30 AM – 9:00 PM (Daily)', homePickup: true, phone: '040-4812-9100' },
        { name: 'Smart Health Diagnostics — Madhapur HITEC Centre', city: 'Hyderabad', pincode: '500081', address: 'Cyber Towers Main Road, Madhapur', hours: '7:00 AM – 8:30 PM (Daily)', homePickup: true, phone: '040-4812-9104' },
        { name: 'Smart Health Clinical Lab — Indiranagar', city: 'Bengaluru', pincode: '560038', address: '100 Feet Road, HAL 2nd Stage, Indiranagar', hours: '6:30 AM – 9:00 PM (Daily)', homePickup: true, phone: '080-4719-2201' },
        { name: 'Smart Health Clinical Lab — Koramangala', city: 'Bengaluru', pincode: '560034', address: '80 Feet Road, 4th Block, Koramangala', hours: '7:00 AM – 8:00 PM (Mon–Sun)', homePickup: true, phone: '080-4719-2209' },
        { name: 'Smart Health Collection Point — T. Nagar', city: 'Chennai', pincode: '600017', address: 'North Usman Road, T. Nagar', hours: '6:30 AM – 8:30 PM (Daily)', homePickup: true, phone: '044-4610-3302' },
        { name: 'Smart Health Diagnostic Hub — Andheri West', city: 'Mumbai', pincode: '400053', address: 'Veera Desai Road, Andheri West', hours: '7:00 AM – 9:00 PM (Daily)', homePickup: true, phone: '022-4918-5501' },
        { name: 'Smart Health Diagnostic Hub — Connaught Place', city: 'New Delhi', pincode: '110001', address: 'Outer Circle, Block M, Connaught Place', hours: '7:00 AM – 8:30 PM (Daily)', homePickup: true, phone: '011-4510-7701' },
        { name: 'Smart Health Collection Point — Benz Circle', city: 'Vijayawada', pincode: '520010', address: 'MG Road, Near Benz Circle', hours: '6:30 AM – 8:30 PM (Daily)', homePickup: true, phone: '0866-248-9011' },
        { name: 'Smart Health Collection Point — MVP Colony', city: 'Visakhapatnam', pincode: '530017', address: 'Sector 4, MVP Double Road', hours: '7:00 AM – 8:30 PM (Daily)', homePickup: true, phone: '0891-278-4410' },
        { name: 'Smart Health Diagnostic Hub — Shivajinagar', city: 'Pune', pincode: '411005', address: 'Fergusson College Road, Shivajinagar', hours: '7:00 AM – 8:30 PM (Daily)', homePickup: true, phone: '020-4120-6612' },
      ],
    },
  },
  updatedAt: '2026-11-10T00:00:00.000Z',
  updatedBy: 'aivirtualcare@gmail.com',
};

function cloneDefaults(): SiteConfig {
  return JSON.parse(JSON.stringify(DEFAULT_SITE_CONFIG));
}

export function mergeWithDefaultSiteConfig(incoming: any): SiteConfig {
  const base = cloneDefaults();
  if (!incoming || typeof incoming !== 'object') return base;

  if (incoming.contact && typeof incoming.contact === 'object') {
    base.contact = {
      careDeskEmail:
        typeof incoming.contact.careDeskEmail === 'string' && incoming.contact.careDeskEmail.trim()
          ? incoming.contact.careDeskEmail.trim()
          : base.contact.careDeskEmail,
      emergencyHotline:
        typeof incoming.contact.emergencyHotline === 'string' && incoming.contact.emergencyHotline.trim()
          ? incoming.contact.emergencyHotline.trim()
          : base.contact.emergencyHotline,
      officeAddress:
        typeof incoming.contact.officeAddress === 'string' && incoming.contact.officeAddress.trim()
          ? incoming.contact.officeAddress.trim()
          : base.contact.officeAddress,
      supportBannerTitle:
        typeof incoming.contact.supportBannerTitle === 'string' && incoming.contact.supportBannerTitle.trim()
          ? incoming.contact.supportBannerTitle.trim()
          : base.contact.supportBannerTitle,
    };
  }

  if (incoming.socials && typeof incoming.socials === 'object') {
    for (const key of SOCIAL_ORDER) {
      const s = incoming.socials[key];
      if (s && typeof s === 'object') {
        base.socials[key] = {
          name: typeof s.name === 'string' && s.name.trim() ? s.name.trim() : base.socials[key].name,
          handle: typeof s.handle === 'string' ? s.handle.trim() : base.socials[key].handle,
          url: typeof s.url === 'string' ? sanitizeExternalUrl(s.url) : base.socials[key].url,
          focus: typeof s.focus === 'string' ? s.focus.trim() : base.socials[key].focus,
          enabled: typeof s.enabled === 'boolean' ? s.enabled : true,
        };
      }
    }
  }

  if (Array.isArray(incoming.customSocials)) {
    base.customSocials = incoming.customSocials
      .filter((item: any) => item && typeof item === 'object')
      .map((item: any, idx: number) => ({
        id: String(item.id || `social-custom-${idx + 1}`).trim(),
        name: String(item.name || '').trim() || 'Social Channel',
        handle: String(item.handle || '').trim(),
        url: sanitizeExternalUrl(item.url),
        focus: String(item.focus || '').trim(),
        enabled: typeof item.enabled === 'boolean' ? item.enabled : true,
      }))
      .slice(0, 12);
  }

  if (incoming.policies && typeof incoming.policies === 'object') {
    for (const key of POLICY_ORDER) {
      const p = incoming.policies[key];
      if (p && typeof p === 'object') {
        const sections: PolicySection[] = Array.isArray(p.sections)
          ? p.sections
              .filter((sec: any) => sec && typeof sec === 'object')
              .map((sec: any) => ({
                heading: String(sec.heading || '').trim(),
                body: String(sec.body || '').trim(),
              }))
              .filter((sec: PolicySection) => sec.heading || sec.body)
          : base.policies[key].sections;

        base.policies[key] = {
          footerLabel:
            typeof p.footerLabel === 'string' && p.footerLabel.trim()
              ? p.footerLabel.trim()
              : base.policies[key].footerLabel,
          sectionLabel:
            typeof p.sectionLabel === 'string' && p.sectionLabel.trim()
              ? p.sectionLabel.trim()
              : base.policies[key].sectionLabel,
          title:
            typeof p.title === 'string' && p.title.trim() ? p.title.trim() : base.policies[key].title,
          subtitle:
            typeof p.subtitle === 'string' ? p.subtitle.trim() : base.policies[key].subtitle,
          effectiveDate:
            typeof p.effectiveDate === 'string' && p.effectiveDate.trim()
              ? p.effectiveDate.trim()
              : base.policies[key].effectiveDate,
          sections: sections.length > 0 ? sections : base.policies[key].sections,
        };
      }
    }
  }

  if (incoming.services && typeof incoming.services === 'object') {
    const om = incoming.services['order-medicine'];
    if (om && typeof om === 'object') {
      base.services['order-medicine'] = {
        footerLabel:
          typeof om.footerLabel === 'string' && om.footerLabel.trim()
            ? om.footerLabel.trim()
            : base.services['order-medicine'].footerLabel,
        sectionLabel:
          typeof om.sectionLabel === 'string' && om.sectionLabel.trim()
            ? om.sectionLabel.trim()
            : base.services['order-medicine'].sectionLabel,
        title:
          typeof om.title === 'string' && om.title.trim()
            ? om.title.trim()
            : base.services['order-medicine'].title,
        subtitle:
          typeof om.subtitle === 'string'
            ? om.subtitle.trim()
            : base.services['order-medicine'].subtitle,
        steps: Array.isArray(om.steps)
          ? om.steps
              .filter((st: any) => st && typeof st === 'object')
              .map((st: any) => ({
                title: String(st.title || '').trim(),
                description: String(st.description || '').trim(),
              }))
          : base.services['order-medicine'].steps,
        medicines: Array.isArray(om.medicines)
          ? om.medicines
              .filter((m: any) => m && typeof m === 'object' && String(m.name || '').trim())
              .map((m: any) => ({
                name: String(m.name || '').trim(),
                molecule: String(m.molecule || '').trim(),
                category: String(m.category || 'General').trim(),
                rx: Boolean(m.rx),
                price: String(m.price || '₹0').trim(),
                pack: String(m.pack || '').trim(),
              }))
          : base.services['order-medicine'].medicines,
      };
    }

    const hp = incoming.services['healthcare-products'];
    if (hp && typeof hp === 'object') {
      base.services['healthcare-products'] = {
        footerLabel:
          typeof hp.footerLabel === 'string' && hp.footerLabel.trim()
            ? hp.footerLabel.trim()
            : base.services['healthcare-products'].footerLabel,
        sectionLabel:
          typeof hp.sectionLabel === 'string' && hp.sectionLabel.trim()
            ? hp.sectionLabel.trim()
            : base.services['healthcare-products'].sectionLabel,
        title:
          typeof hp.title === 'string' && hp.title.trim()
            ? hp.title.trim()
            : base.services['healthcare-products'].title,
        subtitle:
          typeof hp.subtitle === 'string'
            ? hp.subtitle.trim()
            : base.services['healthcare-products'].subtitle,
        products: Array.isArray(hp.products)
          ? hp.products
              .filter((p: any) => p && typeof p === 'object' && String(p.name || '').trim())
              .map((p: any) => ({
                name: String(p.name || '').trim(),
                category: String(p.category || 'Home Essentials').trim(),
                price: String(p.price || '₹0').trim(),
                detail: String(p.detail || '').trim(),
              }))
          : base.services['healthcare-products'].products,
      };
    }

    const lt = incoming.services['lab-tests'];
    if (lt && typeof lt === 'object') {
      base.services['lab-tests'] = {
        footerLabel:
          typeof lt.footerLabel === 'string' && lt.footerLabel.trim()
            ? lt.footerLabel.trim()
            : base.services['lab-tests'].footerLabel,
        sectionLabel:
          typeof lt.sectionLabel === 'string' && lt.sectionLabel.trim()
            ? lt.sectionLabel.trim()
            : base.services['lab-tests'].sectionLabel,
        title:
          typeof lt.title === 'string' && lt.title.trim()
            ? lt.title.trim()
            : base.services['lab-tests'].title,
        subtitle:
          typeof lt.subtitle === 'string'
            ? lt.subtitle.trim()
            : base.services['lab-tests'].subtitle,
        packages: Array.isArray(lt.packages)
          ? lt.packages
              .filter((pkg: any) => pkg && typeof pkg === 'object' && String(pkg.name || '').trim())
              .map((pkg: any) => ({
                name: String(pkg.name || '').trim(),
                category: String(pkg.category || 'Full Body').trim(),
                fasting: String(pkg.fasting || 'No fasting required').trim(),
                reportTime: String(pkg.reportTime || '24 hours').trim(),
                price: String(pkg.price || '₹0').trim(),
                includes: String(pkg.includes || '').trim(),
              }))
          : base.services['lab-tests'].packages,
      };
    }

    const cc = incoming.services['collection-centres'];
    if (cc && typeof cc === 'object') {
      base.services['collection-centres'] = {
        footerLabel:
          typeof cc.footerLabel === 'string' && cc.footerLabel.trim()
            ? cc.footerLabel.trim()
            : base.services['collection-centres'].footerLabel,
        sectionLabel:
          typeof cc.sectionLabel === 'string' && cc.sectionLabel.trim()
            ? cc.sectionLabel.trim()
            : base.services['collection-centres'].sectionLabel,
        title:
          typeof cc.title === 'string' && cc.title.trim()
            ? cc.title.trim()
            : base.services['collection-centres'].title,
        subtitle:
          typeof cc.subtitle === 'string'
            ? cc.subtitle.trim()
            : base.services['collection-centres'].subtitle,
        centres: Array.isArray(cc.centres)
          ? cc.centres
              .filter((c: any) => c && typeof c === 'object' && String(c.name || '').trim())
              .map((c: any) => ({
                name: String(c.name || '').trim(),
                city: String(c.city || '').trim(),
                pincode: String(c.pincode || '').trim(),
                address: String(c.address || '').trim(),
                hours: String(c.hours || '').trim(),
                homePickup: Boolean(c.homePickup),
                phone: String(c.phone || '').trim(),
              }))
          : base.services['collection-centres'].centres,
      };
    }
  }

  if (typeof incoming.updatedAt === 'string' && incoming.updatedAt.trim()) {
    base.updatedAt = incoming.updatedAt;
  }
  if (typeof incoming.updatedBy === 'string' && incoming.updatedBy.trim()) {
    base.updatedBy = incoming.updatedBy;
  }

  return base;
}

export function getCachedSiteConfig(): SiteConfig {
  try {
    if (typeof window === 'undefined') return cloneDefaults();
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return cloneDefaults();
    return mergeWithDefaultSiteConfig(JSON.parse(raw));
  } catch {
    return cloneDefaults();
  }
}

function writeLocalCacheAndNotify(config: SiteConfig): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(config));
      window.dispatchEvent(new CustomEvent(SITE_CONFIG_EVENT, { detail: config }));
    }
  } catch {
    // Ignore storage quota issues
  }
}

export async function fetchServerSiteConfig(): Promise<SiteConfig | null> {
  try {
    const res = await fetch('/api/site-config');
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data.config && typeof data.config === 'object') {
      const merged = mergeWithDefaultSiteConfig(data.config);
      writeLocalCacheAndNotify(merged);
      return merged;
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveSiteConfig(
  nextConfig: SiteConfig,
  adminEmail: string
): Promise<{ ok: boolean; serverSaved: boolean; firestoreSaved: boolean; config: SiteConfig; error?: string }> {
  const normalized = mergeWithDefaultSiteConfig({
    ...nextConfig,
    updatedAt: new Date().toISOString(),
    updatedBy: adminEmail.trim().toLowerCase(),
  });

  // Immediately update local cache and notify all mounted components in this browser
  writeLocalCacheAndNotify(normalized);

  let serverSaved = false;
  let serverError: string | undefined;

  try {
    const normalizedEmail = adminEmail.trim().toLowerCase();
    const res = await fetch('/api/site-config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-email': normalizedEmail,
      },
      body: JSON.stringify({
        adminEmail: normalizedEmail,
        config: normalized,
      }),
    });
    if (res.ok) {
      serverSaved = true;
    } else {
      const body = await res.json().catch(() => ({}));
      serverError = body?.error || `Server returned status ${res.status}`;
    }
  } catch (err: any) {
    serverError = err?.message || 'Network error while saving site configuration.';
  }

  let firestoreSaved = false;
  const firestorePayload = {
    id: 'main',
    configJson: JSON.stringify(normalized),
    updatedAt: normalized.updatedAt,
    updatedBy: normalized.updatedBy || 'aivirtualcare@gmail.com',
    syncedAt: serverTimestamp(),
  };

  try {
    const writes: Promise<any>[] = [];
    if (db) {
      writes.push(setDoc(doc(db, 'site_config', 'main'), firestorePayload, { merge: true }));
    }
    if (smartHealthDb && smartHealthDb !== db) {
      writes.push(
        setDoc(doc(smartHealthDb, 'site_config', 'main'), firestorePayload, { merge: true }).catch(() => {})
      );
    }
    if (writes.length > 0) {
      await Promise.all(writes);
      firestoreSaved = true;
    }
  } catch (err) {
    reportFirestoreDiagnostic(err, OperationType.WRITE, 'site_config/main');
  }

  return {
    ok: serverSaved || firestoreSaved,
    serverSaved,
    firestoreSaved,
    config: normalized,
    error: serverSaved || firestoreSaved ? undefined : serverError,
  };
}

/**
 * Live React hook returning the latest website configuration (Contact, Social Accounts,
 * all 8 Policies, and all 4 Services) with real-time cross-device Firestore onSnapshot
 * sync and server fallback.
 */
export function useSiteConfig(): SiteConfig {
  const [config, setConfig] = useState<SiteConfig>(() => getCachedSiteConfig());

  useEffect(() => {
    let active = true;

    // 1. Fetch latest server-persisted config
    fetchServerSiteConfig().then((serverCfg) => {
      if (active && serverCfg) {
        setConfig(serverCfg);
      }
    });

    // 2. Listen for immediate in-browser updates
    const handleCustomUpdate = (e: Event) => {
      const custom = e as CustomEvent<SiteConfig>;
      if (active && custom.detail) {
        setConfig(mergeWithDefaultSiteConfig(custom.detail));
      }
    };
    const handleStorageUpdate = (e: StorageEvent) => {
      if (active && e.key === LOCAL_STORAGE_KEY && e.newValue) {
        try {
          setConfig(mergeWithDefaultSiteConfig(JSON.parse(e.newValue)));
        } catch {
          // ignore malformed storage value
        }
      }
    };
    window.addEventListener(SITE_CONFIG_EVENT, handleCustomUpdate);
    window.addEventListener('storage', handleStorageUpdate);

    // 3. Subscribe to Firestore live onSnapshot for instant cross-device sync
    let unsubscribe: (() => void) | null = null;
    if (db) {
      try {
        unsubscribe = onSnapshot(
          doc(db, 'site_config', 'main'),
          (snap) => {
            if (!active || !snap.exists()) return;
            const raw = snap.data();
            let parsed: any = null;
            if (typeof raw?.configJson === 'string') {
              try {
                parsed = JSON.parse(raw.configJson);
              } catch {
                parsed = null;
              }
            } else if (raw?.contact || raw?.policies || raw?.socials || raw?.services) {
              parsed = raw;
            }
            if (parsed) {
              const merged = mergeWithDefaultSiteConfig(parsed);
              setConfig(merged);
              try {
                window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged));
              } catch {
                // ignore storage write failures
              }
            }
          },
          (err) => {
            reportFirestoreDiagnostic(err, OperationType.GET, 'site_config/main');
          }
        );
      } catch {
        // Ignore if Firestore is unavailable
      }
    }

    return () => {
      active = false;
      window.removeEventListener(SITE_CONFIG_EVENT, handleCustomUpdate);
      window.removeEventListener('storage', handleStorageUpdate);
      if (unsubscribe) unsubscribe();
    };
  }, []);

  return config;
}
