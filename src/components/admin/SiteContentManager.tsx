import React, { useEffect, useRef, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  Mail,
  MapPin,
  PhoneCall,
  Plus,
  RotateCcw,
  Save,
  Share2,
  Stethoscope,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import {
  CollectionCentreItem,
  CustomSocialLink,
  DEFAULT_SITE_CONFIG,
  HealthcareProductItem,
  LabTestPackageItem,
  MedicineCatalogItem,
  POLICY_ORDER,
  PolicyKey,
  SERVICE_ORDER,
  SOCIAL_ORDER,
  ServiceKey,
  SiteConfig,
  SocialKey,
  mergeWithDefaultSiteConfig,
  sanitizeExternalUrl,
  saveSiteConfig,
  useSiteConfig,
} from '../../services/siteConfigStore';

export type EditorSectionTab = 'socials' | 'contact' | 'policies' | 'services';

interface SiteContentManagerProps {
  adminEmail: string;
  initialSection?: EditorSectionTab;
}

export const SiteContentManager: React.FC<SiteContentManagerProps> = ({
  adminEmail,
  initialSection = 'socials',
}) => {
  const liveConfig = useSiteConfig();

  const [draft, setDraft] = useState<SiteConfig>(() => mergeWithDefaultSiteConfig(liveConfig));
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [activeSection, setActiveSection] = useState<EditorSectionTab>(initialSection);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [inlineNotice, setInlineNotice] = useState<string | null>(null);
  const [pendingFocus, setPendingFocus] = useState<
    { kind: 'social' } | { kind: 'policy'; key: string } | null
  >(null);

  const customSocialInputRef = useRef<HTMLInputElement | null>(null);
  const policyClauseCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const policyClauseInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    setActiveSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    if (!pendingFocus) return;
    if (pendingFocus.kind === 'social') {
      const inputEl = customSocialInputRef.current;
      if (inputEl) {
        inputEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        inputEl.focus();
        inputEl.select();
      }
    } else if (pendingFocus.kind === 'policy') {
      const cardEl = policyClauseCardRefs.current[pendingFocus.key];
      const inputEl = policyClauseInputRefs.current[pendingFocus.key];
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      if (inputEl) {
        inputEl.focus();
        inputEl.select();
      }
    }
    setPendingFocus(null);
  }, [pendingFocus, draft]);
  const [selectedPolicy, setSelectedPolicy] = useState<PolicyKey>('editorial-policy');
  const [selectedService, setSelectedService] = useState<ServiceKey>('order-medicine');
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  // Sync draft with remote changes only when admin has no local unsaved edits
  useEffect(() => {
    if (!hasUnsavedChanges) {
      setDraft(mergeWithDefaultSiteConfig(liveConfig));
    }
  }, [liveConfig, hasUnsavedChanges]);

  const showTransientNotice = (msg: string, highlightId?: string) => {
    setInlineNotice(msg);
    if (highlightId) {
      setRecentlyAddedId(highlightId);
      setTimeout(() => {
        setRecentlyAddedId((curr) => (curr === highlightId ? null : curr));
      }, 3500);
    }
  };

  const updateDraft = (updater: (prev: SiteConfig) => SiteConfig) => {
    setDraft((prev) => updater(prev));
    setHasUnsavedChanges(true);
    setStatusMessage(null);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setStatusMessage(null);
    try {
      const result = await saveSiteConfig(draft, adminEmail || 'aivirtualcare@gmail.com');
      if (result.ok) {
        setDraft(result.config);
        setHasUnsavedChanges(false);
        setStatusMessage({
          type: 'success',
          text: 'Changes published live to the footer, all policy pages, social channels, and service pages across all devices.',
        });
      } else {
        setStatusMessage({
          type: 'error',
          text: result.error || 'Could not publish changes to the server. Please verify you are signed in as Master Admin.',
        });
      }
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err?.message || 'Unexpected error while saving site configuration.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetAllDefaults = async () => {
    const freshDefaults = mergeWithDefaultSiteConfig(DEFAULT_SITE_CONFIG);
    setDraft(freshDefaults);
    setConfirmResetAll(false);
    setIsSaving(true);
    try {
      const result = await saveSiteConfig(freshDefaults, adminEmail || 'aivirtualcare@gmail.com');
      setHasUnsavedChanges(!result.ok);
      setStatusMessage(
        result.ok
          ? { type: 'success', text: 'All policies, social accounts, contact details, and services restored to defaults.' }
          : { type: 'error', text: result.error || 'Failed to restore defaults on server.' }
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetSelectedPolicy = () => {
    const defaultPolicy = JSON.parse(JSON.stringify(DEFAULT_SITE_CONFIG.policies[selectedPolicy]));
    updateDraft((prev) => ({
      ...prev,
      policies: {
        ...prev.policies,
        [selectedPolicy]: defaultPolicy,
      },
    }));
  };

  const handleResetSelectedService = () => {
    const defaultService = JSON.parse(JSON.stringify(DEFAULT_SITE_CONFIG.services[selectedService]));
    updateDraft((prev) => ({
      ...prev,
      services: {
        ...prev.services,
        [selectedService]: defaultService,
      },
    }));
  };

  // --- Contact & Social Updaters ---
  const updateContactField = (field: keyof SiteConfig['contact'], value: string) => {
    updateDraft((prev) => ({
      ...prev,
      contact: {
        ...prev.contact,
        [field]: value,
      },
    }));
  };

  const updateSocialField = (
    key: SocialKey,
    field: 'name' | 'handle' | 'url' | 'focus' | 'enabled',
    value: string | boolean
  ) => {
    updateDraft((prev) => ({
      ...prev,
      socials: {
        ...prev.socials,
        [key]: {
          ...prev.socials[key],
          [field]: value,
        },
      },
    }));
  };

  const addCustomSocial = () => {
    if ((draft.customSocials?.length || 0) >= 12) {
      showTransientNotice('Maximum of 12 custom social media links reached.');
      return;
    }
    const newId = `social-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    updateDraft((prev) => ({
      ...prev,
      customSocials: [
        {
          id: newId,
          name: 'LinkedIn',
          handle: '@smarthealth-official',
          url: 'https://linkedin.com/company/smarthealth',
          focus: 'Institutional healthcare partnerships, clinical careers, and medical technology updates.',
          enabled: true,
        },
        ...(prev.customSocials || []),
      ],
    }));
    showTransientNotice(
      'New custom social link added below — edit the platform name, handle, and URL, then click "Save & Publish Live".',
      newId
    );
    setPendingFocus({ kind: 'social' });
  };

  const updateCustomSocial = (index: number, patch: Partial<CustomSocialLink>) => {
    updateDraft((prev) => {
      const next = [...(prev.customSocials || [])];
      next[index] = { ...next[index], ...patch };
      return { ...prev, customSocials: next };
    });
  };

  const removeCustomSocial = (index: number) => {
    updateDraft((prev) => ({
      ...prev,
      customSocials: (prev.customSocials || []).filter((_, idx) => idx !== index),
    }));
    showTransientNotice('Custom social link removed from draft. Click "Save & Publish Live" to update the live site.');
  };

  // --- Policy Updaters ---
  const activePolicy = draft.policies[selectedPolicy];

  const updatePolicyField = (field: 'footerLabel' | 'title' | 'subtitle' | 'effectiveDate', value: string) => {
    updateDraft((prev) => ({
      ...prev,
      policies: {
        ...prev.policies,
        [selectedPolicy]: {
          ...prev.policies[selectedPolicy],
          [field]: value,
        },
      },
    }));
  };

  const updatePolicySection = (index: number, field: 'heading' | 'body', value: string) => {
    updateDraft((prev) => {
      const nextSections = [...prev.policies[selectedPolicy].sections];
      nextSections[index] = { ...nextSections[index], [field]: value };
      return {
        ...prev,
        policies: {
          ...prev.policies,
          [selectedPolicy]: {
            ...prev.policies[selectedPolicy],
            sections: nextSections,
          },
        },
      };
    });
  };

  const addPolicySection = () => {
    const nextIndex = draft.policies[selectedPolicy].sections.length;
    const clauseKey = `${selectedPolicy}-sec-${nextIndex}`;
    updateDraft((prev) => {
      const current = prev.policies[selectedPolicy];
      return {
        ...prev,
        policies: {
          ...prev.policies,
          [selectedPolicy]: {
            ...current,
            sections: [
              ...current.sections,
              {
                heading: `${current.sections.length + 1}. New Policy Clause`,
                body: '',
              },
            ],
          },
        },
      };
    });
    showTransientNotice(
      `Added Section ${nextIndex + 1} to "${draft.policies[selectedPolicy].footerLabel}" — enter the clause details and click "Save & Publish Live".`,
      clauseKey
    );
    setPendingFocus({ kind: 'policy', key: clauseKey });
  };

  const removePolicySection = (index: number) => {
    updateDraft((prev) => {
      const current = prev.policies[selectedPolicy];
      if (current.sections.length <= 1) return prev;
      return {
        ...prev,
        policies: {
          ...prev.policies,
          [selectedPolicy]: {
            ...current,
            sections: current.sections.filter((_, idx) => idx !== index),
          },
        },
      };
    });
  };

  // --- Service Updaters ---
  const updateServiceMeta = (
    serviceKey: ServiceKey,
    field: 'footerLabel' | 'title' | 'subtitle',
    value: string
  ) => {
    updateDraft((prev) => ({
      ...prev,
      services: {
        ...prev.services,
        [serviceKey]: {
          ...prev.services[serviceKey],
          [field]: value,
        },
      },
    }));
  };

  const updateOrderStep = (index: number, field: 'title' | 'description', value: string) => {
    updateDraft((prev) => {
      const nextSteps = [...prev.services['order-medicine'].steps];
      nextSteps[index] = { ...nextSteps[index], [field]: value };
      return {
        ...prev,
        services: {
          ...prev.services,
          'order-medicine': {
            ...prev.services['order-medicine'],
            steps: nextSteps,
          },
        },
      };
    });
  };

  const updateMedicine = (index: number, patch: Partial<MedicineCatalogItem>) => {
    updateDraft((prev) => {
      const next = [...prev.services['order-medicine'].medicines];
      next[index] = { ...next[index], ...patch };
      return {
        ...prev,
        services: {
          ...prev.services,
          'order-medicine': {
            ...prev.services['order-medicine'],
            medicines: next,
          },
        },
      };
    });
  };

  const addMedicine = () => {
    updateDraft((prev) => ({
      ...prev,
      services: {
        ...prev.services,
        'order-medicine': {
          ...prev.services['order-medicine'],
          medicines: [
            {
              name: 'New Medicine 500mg Tablet',
              molecule: 'Active Salt Composition',
              category: 'General Care',
              rx: false,
              price: '₹50',
              pack: 'Strip of 10 tablets',
            },
            ...prev.services['order-medicine'].medicines,
          ],
        },
      },
    }));
  };

  const removeMedicine = (index: number) => {
    updateDraft((prev) => ({
      ...prev,
      services: {
        ...prev.services,
        'order-medicine': {
          ...prev.services['order-medicine'],
          medicines: prev.services['order-medicine'].medicines.filter((_, idx) => idx !== index),
        },
      },
    }));
  };

  const updateProduct = (index: number, patch: Partial<HealthcareProductItem>) => {
    updateDraft((prev) => {
      const next = [...prev.services['healthcare-products'].products];
      next[index] = { ...next[index], ...patch };
      return {
        ...prev,
        services: {
          ...prev.services,
          'healthcare-products': {
            ...prev.services['healthcare-products'],
            products: next,
          },
        },
      };
    });
  };

  const addProduct = () => {
    updateDraft((prev) => ({
      ...prev,
      services: {
        ...prev.services,
        'healthcare-products': {
          ...prev.services['healthcare-products'],
          products: [
            {
              name: 'New Healthcare Device',
              category: 'Home Essentials',
              price: '₹999',
              detail: 'Clinically calibrated home monitoring device with warranty support.',
            },
            ...prev.services['healthcare-products'].products,
          ],
        },
      },
    }));
  };

  const removeProduct = (index: number) => {
    updateDraft((prev) => ({
      ...prev,
      services: {
        ...prev.services,
        'healthcare-products': {
          ...prev.services['healthcare-products'],
          products: prev.services['healthcare-products'].products.filter((_, idx) => idx !== index),
        },
      },
    }));
  };

  const updateLabPackage = (index: number, patch: Partial<LabTestPackageItem>) => {
    updateDraft((prev) => {
      const next = [...prev.services['lab-tests'].packages];
      next[index] = { ...next[index], ...patch };
      return {
        ...prev,
        services: {
          ...prev.services,
          'lab-tests': {
            ...prev.services['lab-tests'],
            packages: next,
          },
        },
      };
    });
  };

  const addLabPackage = () => {
    updateDraft((prev) => ({
      ...prev,
      services: {
        ...prev.services,
        'lab-tests': {
          ...prev.services['lab-tests'],
          packages: [
            {
              name: 'New Preventive Diagnostic Panel',
              category: 'Full Body',
              fasting: 'No fasting required',
              reportTime: '24 hours',
              price: '₹599',
              includes: 'CBC, Glucose, Thyroid Profile',
            },
            ...prev.services['lab-tests'].packages,
          ],
        },
      },
    }));
  };

  const removeLabPackage = (index: number) => {
    updateDraft((prev) => ({
      ...prev,
      services: {
        ...prev.services,
        'lab-tests': {
          ...prev.services['lab-tests'],
          packages: prev.services['lab-tests'].packages.filter((_, idx) => idx !== index),
        },
      },
    }));
  };

  const updateCollectionCentre = (index: number, patch: Partial<CollectionCentreItem>) => {
    updateDraft((prev) => {
      const next = [...prev.services['collection-centres'].centres];
      next[index] = { ...next[index], ...patch };
      return {
        ...prev,
        services: {
          ...prev.services,
          'collection-centres': {
            ...prev.services['collection-centres'],
            centres: next,
          },
        },
      };
    });
  };

  const addCollectionCentre = () => {
    updateDraft((prev) => ({
      ...prev,
      services: {
        ...prev.services,
        'collection-centres': {
          ...prev.services['collection-centres'],
          centres: [
            {
              name: 'Smart Health Collection Point — New Branch',
              city: 'Hyderabad',
              pincode: '500001',
              address: 'Main Road, Central Medical Plaza',
              hours: '7:00 AM – 8:30 PM (Daily)',
              homePickup: true,
              phone: '040-4812-9199',
            },
            ...prev.services['collection-centres'].centres,
          ],
        },
      },
    }));
  };

  const removeCollectionCentre = (index: number) => {
    updateDraft((prev) => ({
      ...prev,
      services: {
        ...prev.services,
        'collection-centres': {
          ...prev.services['collection-centres'],
          centres: prev.services['collection-centres'].centres.filter((_, idx) => idx !== index),
        },
      },
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header & Global Save Actions */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
              <Globe className="w-5 h-5 text-teal-700 dark:text-teal-400" />
              <span>Website Policies, Social Accounts, Contact &amp; Services</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Edit all 8 healthcare policies, Instagram/Facebook/YouTube/Twitter accounts, Care Desk email, office address, and all 4 Our Services catalogs. Saved updates sync live across all devices.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {hasUnsavedChanges && (
              <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                Unsaved edits
              </span>
            )}

            {!confirmResetAll ? (
              <button
                type="button"
                onClick={() => setConfirmResetAll(true)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore All Defaults</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 px-2.5 py-1.5 rounded-lg text-xs">
                <span className="font-semibold text-amber-900 dark:text-amber-200">Reset everything?</span>
                <button
                  type="button"
                  onClick={handleResetAllDefaults}
                  className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetAll(false)}
                  className="px-2 py-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={isSaving}
              onClick={handleSave}
              className="px-5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors shadow-xs"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Publishing...' : 'Save & Publish Live'}</span>
            </button>
          </div>
        </div>

        {statusMessage && (
          <div
            className={`p-3.5 rounded-lg border text-xs font-medium flex items-center gap-2 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Section Sub-Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setActiveSection('socials')}
            className={`px-4 py-2 text-xs font-semibold rounded-md inline-flex items-center gap-2 transition-colors cursor-pointer ${
              activeSection === 'socials'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Social Media Links ({SOCIAL_ORDER.length + (draft.customSocials?.length || 0)})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('contact')}
            className={`px-4 py-2 text-xs font-semibold rounded-md inline-flex items-center gap-2 transition-colors cursor-pointer ${
              activeSection === 'contact'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Contact &amp; Office</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('policies')}
            className={`px-4 py-2 text-xs font-semibold rounded-md inline-flex items-center gap-2 transition-colors cursor-pointer ${
              activeSection === 'policies'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>All Policies (8)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('services')}
            className={`px-4 py-2 text-xs font-semibold rounded-md inline-flex items-center gap-2 transition-colors cursor-pointer ${
              activeSection === 'services'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            <span>Our Services (4)</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          TAB 1: SOCIAL MEDIA LINKS EDITOR
         ===================================================================== */}
      {activeSection === 'socials' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                  <span>Social Media Links (Instagram, Facebook, YouTube, Twitter / X &amp; Custom)</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Update profile URLs, handles, channel descriptions, or visibility in the website Footer and Social Channels page.
                </p>
              </div>
              <button
                type="button"
                onClick={addCustomSocial}
                className="px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Custom Social Link</span>
              </button>
            </div>

            {inlineNotice && activeSection === 'socials' && (
              <div className="p-3 rounded-lg bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs font-medium text-teal-900 dark:text-teal-200 flex items-center justify-between gap-2">
                <span>{inlineNotice}</span>
                <button
                  type="button"
                  onClick={() => setInlineNotice(null)}
                  className="text-[11px] font-bold underline cursor-pointer shrink-0"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Additional Custom Social Links — Rendered right at the top immediately beneath Add button */}
            {(draft.customSocials?.length || 0) > 0 && (
              <div className="pb-5 border-b border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Additional Custom Social Links ({draft.customSocials.length})
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {draft.customSocials.map((item, idx) => {
                    const safeUrl = sanitizeExternalUrl(item.url);
                    const isUrlInvalid = item.url.trim().length > 0 && !safeUrl;
                    const isHighlighted = recentlyAddedId === item.id;
                    return (
                      <div
                        key={item.id || idx}
                        className={`p-4 rounded-lg border space-y-2.5 bg-slate-50/50 dark:bg-slate-950/40 text-xs transition-all ${
                          isHighlighted
                            ? 'border-teal-500 ring-2 ring-teal-500/25'
                            : 'border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 dark:text-slate-100">
                            {item.name || 'Custom Channel'}
                            {isHighlighted && (
                              <span className="ml-2 text-[11px] font-bold text-teal-700 dark:text-teal-400">
                                · New
                              </span>
                            )}
                          </span>
                          <div className="flex items-center gap-3">
                            <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={item.enabled !== false}
                                onChange={(e) => updateCustomSocial(idx, { enabled: e.target.checked })}
                                className="rounded border-slate-300 text-teal-700"
                              />
                              <span>Show</span>
                            </label>
                            <button
                              type="button"
                              onClick={() => removeCustomSocial(idx)}
                              className="text-rose-600 hover:text-rose-700 inline-flex items-center gap-1 font-semibold cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              Platform Name
                            </label>
                            <input
                              ref={idx === 0 ? customSocialInputRef : undefined}
                              type="text"
                              value={item.name}
                              onChange={(e) => updateCustomSocial(idx, { name: e.target.value })}
                              placeholder="LinkedIn, WhatsApp, Telegram..."
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              Handle / Label
                            </label>
                            <input
                              type="text"
                              value={item.handle}
                              onChange={(e) => updateCustomSocial(idx, { handle: e.target.value })}
                              placeholder="@handle"
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <label className="block font-semibold text-slate-700 dark:text-slate-300">
                              Profile URL (https://)
                            </label>
                            {safeUrl && (
                              <a
                                href={safeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                              >
                                <span>Test Link</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                          <input
                            type="url"
                            value={item.url}
                            onChange={(e) => updateCustomSocial(idx, { url: e.target.value })}
                            placeholder="https://linkedin.com/company/..."
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono text-[11px]"
                          />
                          {isUrlInvalid && (
                            <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">
                              Please enter a valid http:// or https:// URL.
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Channel Description
                          </label>
                          <textarea
                            rows={2}
                            value={item.focus}
                            onChange={(e) => updateCustomSocial(idx, { focus: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SOCIAL_ORDER.map((socialKey) => {
                const account = draft.socials[socialKey];
                const rawUrl = account.url.trim();
                const safeUrl = sanitizeExternalUrl(rawUrl);
                const isUrlInvalid = rawUrl.length > 0 && !safeUrl;
                const isEnabled = account.enabled !== false;

                return (
                  <div
                    key={socialKey}
                    className={`p-4 rounded-lg border space-y-3 transition-opacity ${
                      isEnabled
                        ? 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40'
                        : 'border-slate-200/70 dark:border-slate-800/60 bg-slate-100/60 dark:bg-slate-950/20 opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {account.name}
                      </h4>
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isEnabled}
                          onChange={(e) => updateSocialField(socialKey, 'enabled', e.target.checked)}
                          className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                        />
                        <span>Show in Footer</span>
                      </label>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Platform Display Name
                          </label>
                          <input
                            type="text"
                            value={account.name}
                            onChange={(e) => updateSocialField(socialKey, 'name', e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Handle / Page Name
                          </label>
                          <input
                            type="text"
                            value={account.handle}
                            onChange={(e) => updateSocialField(socialKey, 'handle', e.target.value)}
                            placeholder={`@your_${socialKey}_handle`}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <label className="block font-semibold text-slate-700 dark:text-slate-300">
                            Profile / Channel URL (https://)
                          </label>
                          {safeUrl && (
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                            >
                              <span>Test Link</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                        <input
                          type="url"
                          value={account.url}
                          onChange={(e) => updateSocialField(socialKey, 'url', e.target.value)}
                          placeholder={`https://${socialKey === 'twitter' ? 'x' : socialKey}.com/youraccount`}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono text-[11px]"
                        />
                        {isUrlInvalid && (
                          <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">
                            Please enter a valid http:// or https:// URL.
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Channel Description
                        </label>
                        <textarea
                          rows={2}
                          value={account.focus}
                          onChange={(e) => updateSocialField(socialKey, 'focus', e.target.value)}
                          placeholder="Describe what patients and doctors will find on this channel..."
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 2: CARE DESK EMAIL, EMERGENCY HOTLINE & OFFICE ADDRESS
         ===================================================================== */}
      {activeSection === 'contact' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                <span>Care Desk Email, Emergency Hotline &amp; Office Address</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Displayed in the website footer, Customer Support Policy, Editorial Desk, and Compliance notices.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-teal-700" />
                  <span>Care Desk Email</span>
                </label>
                <input
                  type="email"
                  value={draft.contact.careDeskEmail}
                  onChange={(e) => updateContactField('careDeskEmail', e.target.value)}
                  placeholder="care@smarthealth.org"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <PhoneCall className="w-3.5 h-3.5 text-rose-600" />
                  <span>Emergency Hotline</span>
                </label>
                <input
                  type="text"
                  value={draft.contact.emergencyHotline}
                  onChange={(e) => updateContactField('emergencyHotline', e.target.value)}
                  placeholder="1-800-555-9111"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Support Section Heading
                </label>
                <input
                  type="text"
                  value={draft.contact.supportBannerTitle}
                  onChange={(e) => updateContactField('supportBannerTitle', e.target.value)}
                  placeholder="24x7 Clinical & Trauma Support"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-teal-700" />
                  <span>Registered Office Address</span>
                </label>
                <textarea
                  rows={2}
                  value={draft.contact.officeAddress}
                  onChange={(e) => updateContactField('officeAddress', e.target.value)}
                  placeholder="Enter full office street address, city, state, and PIN code"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 2: ALL 8 POLICIES EDITOR
         ===================================================================== */}
      {activeSection === 'policies' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Policy List Sidebar */}
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-2 pb-1">
              Select Policy to Edit (8)
            </h3>
            <div className="space-y-1">
              {POLICY_ORDER.map((policyKey) => {
                const pol = draft.policies[policyKey];
                const isSelected = selectedPolicy === policyKey;
                return (
                  <button
                    key={policyKey}
                    type="button"
                    onClick={() => setSelectedPolicy(policyKey)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-teal-700 text-white font-bold shadow-2xs'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium'
                    }`}
                  >
                    <span className="truncate">{pol.footerLabel}</span>
                    <span
                      className={`text-[11px] font-mono shrink-0 ${
                        isSelected ? 'text-teal-100' : 'text-slate-400'
                      }`}
                    >
                      {pol.sections.length} sec
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Policy Editor */}
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                  Editing Policy Document
                </p>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {activePolicy.footerLabel}
                </h3>
              </div>

              <button
                type="button"
                onClick={handleResetSelectedPolicy}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Policy</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Footer Link Label
                </label>
                <input
                  type="text"
                  value={activePolicy.footerLabel}
                  onChange={(e) => updatePolicyField('footerLabel', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Effective / Last Revised Date
                </label>
                <input
                  type="text"
                  value={activePolicy.effectiveDate}
                  onChange={(e) => updatePolicyField('effectiveDate', e.target.value)}
                  placeholder="November 10, 2026"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Policy Page Title
                </label>
                <input
                  type="text"
                  value={activePolicy.title}
                  onChange={(e) => updatePolicyField('title', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Policy Summary / Subtitle
                </label>
                <textarea
                  rows={2}
                  value={activePolicy.subtitle}
                  onChange={(e) => updatePolicyField('subtitle', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            {/* Policy Clauses / Sections */}
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Policy Clauses &amp; Sections ({activePolicy.sections.length})
                </h4>
                <button
                  type="button"
                  onClick={addPolicySection}
                  className="px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Clause</span>
                </button>
              </div>

              {inlineNotice && activeSection === 'policies' && (
                <div className="p-3 rounded-lg bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs font-medium text-teal-900 dark:text-teal-200 flex items-center justify-between gap-2">
                  <span>{inlineNotice}</span>
                  <button
                    type="button"
                    onClick={() => setInlineNotice(null)}
                    className="text-[11px] font-bold underline cursor-pointer shrink-0"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              <div className="space-y-3">
                {activePolicy.sections.map((section, idx) => {
                  const clauseKey = `${selectedPolicy}-sec-${idx}`;
                  const isHighlighted = recentlyAddedId === clauseKey;
                  return (
                    <div
                      key={clauseKey}
                      ref={(el) => {
                        policyClauseCardRefs.current[clauseKey] = el;
                      }}
                      className={`p-4 rounded-lg border bg-slate-50/50 dark:bg-slate-950/40 space-y-2.5 text-xs transition-all ${
                        isHighlighted
                          ? 'border-teal-500 ring-2 ring-teal-500/25'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold text-slate-500">
                          Section {idx + 1}
                          {isHighlighted && (
                            <span className="ml-2 font-sans font-bold text-teal-700 dark:text-teal-400">
                              · New Clause
                            </span>
                          )}
                        </span>
                        {activePolicy.sections.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removePolicySection(idx)}
                            className="text-rose-600 hover:text-rose-700 dark:text-rose-400 inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>

                      <input
                        ref={(el) => {
                          policyClauseInputRefs.current[clauseKey] = el;
                        }}
                        type="text"
                        value={section.heading}
                        onChange={(e) => updatePolicySection(idx, 'heading', e.target.value)}
                        placeholder="Section heading..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold"
                      />
                      <textarea
                        rows={3}
                        value={section.body}
                        onChange={(e) => updatePolicySection(idx, 'body', e.target.value)}
                        placeholder="Write the full policy clause details..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 leading-relaxed"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={addPolicySection}
                  className="px-3.5 py-2 rounded-lg border border-teal-700 text-teal-700 dark:text-teal-400 dark:border-teal-500 hover:bg-teal-50 dark:hover:bg-teal-950/40 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Another Clause</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 3: OUR SERVICES EDITOR (ALL 4 SERVICES)
         ===================================================================== */}
      {activeSection === 'services' && (
        <div className="space-y-5">
          {/* Service Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {SERVICE_ORDER.map((srvKey) => (
                <button
                  key={srvKey}
                  type="button"
                  onClick={() => setSelectedService(srvKey)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    selectedService === srvKey
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {draft.services[srvKey].footerLabel}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleResetSelectedService}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset This Service</span>
            </button>
          </div>

          {/* Service Metadata Editor */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Service Header &amp; Footer Link Settings
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Footer Menu Label
                </label>
                <input
                  type="text"
                  value={draft.services[selectedService].footerLabel}
                  onChange={(e) => updateServiceMeta(selectedService, 'footerLabel', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Dedicated Page Title
                </label>
                <input
                  type="text"
                  value={draft.services[selectedService].title}
                  onChange={(e) => updateServiceMeta(selectedService, 'title', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Service Description / Subtitle
                </label>
                <textarea
                  rows={2}
                  value={draft.services[selectedService].subtitle}
                  onChange={(e) => updateServiceMeta(selectedService, 'subtitle', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          {/* SERVICE 1: ORDER MEDICINE */}
          {selectedService === 'order-medicine' && (
            <div className="space-y-5">
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Ordering Process Steps (3 Steps)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {draft.services['order-medicine'].steps.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2 bg-slate-50/50 dark:bg-slate-950/40"
                    >
                      <input
                        type="text"
                        value={step.title}
                        onChange={(e) => updateOrderStep(idx, 'title', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold text-slate-900 dark:text-slate-100"
                      />
                      <textarea
                        rows={3}
                        value={step.description}
                        onChange={(e) => updateOrderStep(idx, 'description', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      Medicines Catalog ({draft.services['order-medicine'].medicines.length} Items)
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Updates both the Order Medicine page and Browse All Medicines directory.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addMedicine}
                    className="px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Medicine</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {draft.services['order-medicine'].medicines.map((med, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs items-end"
                    >
                      <div className="lg:col-span-2">
                        <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">Medicine Name</label>
                        <input
                          type="text"
                          value={med.name}
                          onChange={(e) => updateMedicine(idx, { name: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                        />
                      </div>
                      <div className="lg:col-span-2">
                        <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">Active Molecule / Salt</label>
                        <input
                          type="text"
                          value={med.molecule}
                          onChange={(e) => updateMedicine(idx, { molecule: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">Category</label>
                        <input
                          type="text"
                          value={med.category}
                          onChange={(e) => updateMedicine(idx, { category: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">Price (MRP)</label>
                        <input
                          type="text"
                          value={med.price}
                          onChange={(e) => updateMedicine(idx, { price: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-slate-900 dark:text-slate-100"
                        />
                      </div>
                      <div className="lg:col-span-3">
                        <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">Pack Size</label>
                        <input
                          type="text"
                          value={med.pack}
                          onChange={(e) => updateMedicine(idx, { pack: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                        />
                      </div>
                      <div className="lg:col-span-2 flex items-center gap-2 py-1.5">
                        <input
                          id={`med-rx-${idx}`}
                          type="checkbox"
                          checked={med.rx}
                          onChange={(e) => updateMedicine(idx, { rx: e.target.checked })}
                          className="rounded border-slate-300"
                        />
                        <label htmlFor={`med-rx-${idx}`} className="font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                          Prescription Required (Rx)
                        </label>
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => removeMedicine(idx)}
                          className="px-2.5 py-1.5 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SERVICE 2: HEALTHCARE PRODUCTS */}
          {selectedService === 'healthcare-products' && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Healthcare Products &amp; IoT Kits ({draft.services['healthcare-products'].products.length} Items)
                </h3>
                <button
                  type="button"
                  onClick={addProduct}
                  className="px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Product</span>
                </button>
              </div>

              <div className="space-y-3">
                {draft.services['healthcare-products'].products.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs items-end"
                  >
                    <div className="lg:col-span-3">
                      <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">Product Name</label>
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => updateProduct(idx, { name: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="lg:col-span-2">
                      <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">Category</label>
                      <input
                        type="text"
                        value={item.category}
                        onChange={(e) => updateProduct(idx, { category: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">Price</label>
                      <input
                        type="text"
                        value={item.price}
                        onChange={(e) => updateProduct(idx, { price: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="lg:col-span-5">
                      <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">Product Details</label>
                      <input
                        type="text"
                        value={item.detail}
                        onChange={(e) => updateProduct(idx, { detail: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeProduct(idx)}
                        className="px-2.5 py-1.5 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SERVICE 3: LAB TESTS */}
          {selectedService === 'lab-tests' && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Diagnostic Lab Test Packages ({draft.services['lab-tests'].packages.length} Packages)
                </h3>
                <button
                  type="button"
                  onClick={addLabPackage}
                  className="px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Lab Package</span>
                </button>
              </div>

              <div className="space-y-3">
                {draft.services['lab-tests'].packages.map((pkg, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs items-end"
                  >
                    <div className="lg:col-span-3">
                      <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">Package Name</label>
                      <input
                        type="text"
                        value={pkg.name}
                        onChange={(e) => updateLabPackage(idx, { name: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">Category</label>
                      <input
                        type="text"
                        value={pkg.category}
                        onChange={(e) => updateLabPackage(idx, { category: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">Fasting Info</label>
                      <input
                        type="text"
                        value={pkg.fasting}
                        onChange={(e) => updateLabPackage(idx, { fasting: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">Price</label>
                      <input
                        type="text"
                        value={pkg.price}
                        onChange={(e) => updateLabPackage(idx, { price: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">Report Time</label>
                      <input
                        type="text"
                        value={pkg.reportTime}
                        onChange={(e) => updateLabPackage(idx, { reportTime: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="lg:col-span-4">
                      <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">Included Tests / Parameters</label>
                      <input
                        type="text"
                        value={pkg.includes}
                        onChange={(e) => updateLabPackage(idx, { includes: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeLabPackage(idx)}
                        className="px-2.5 py-1.5 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SERVICE 4: FIND NEAREST COLLECTION CENTRE */}
          {selectedService === 'collection-centres' && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Diagnostic Collection Centres ({draft.services['collection-centres'].centres.length} Locations)
                </h3>
                <button
                  type="button"
                  onClick={addCollectionCentre}
                  className="px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Collection Centre</span>
                </button>
              </div>

              <div className="space-y-3">
                {draft.services['collection-centres'].centres.map((centre, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs items-end"
                  >
                    <div className="lg:col-span-3">
                      <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">Centre Name</label>
                      <input
                        type="text"
                        value={centre.name}
                        onChange={(e) => updateCollectionCentre(idx, { name: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">City</label>
                      <input
                        type="text"
                        value={centre.city}
                        onChange={(e) => updateCollectionCentre(idx, { city: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">PIN Code</label>
                      <input
                        type="text"
                        value={centre.pincode}
                        onChange={(e) => updateCollectionCentre(idx, { pincode: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">Phone</label>
                      <input
                        type="text"
                        value={centre.phone}
                        onChange={(e) => updateCollectionCentre(idx, { phone: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="lg:col-span-3">
                      <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">Street Address</label>
                      <input
                        type="text"
                        value={centre.address}
                        onChange={(e) => updateCollectionCentre(idx, { address: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">Operating Hours</label>
                      <input
                        type="text"
                        value={centre.hours}
                        onChange={(e) => updateCollectionCentre(idx, { hours: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="flex items-center gap-2 py-1.5">
                      <input
                        id={`cc-home-${idx}`}
                        type="checkbox"
                        checked={centre.homePickup}
                        onChange={(e) => updateCollectionCentre(idx, { homePickup: e.target.checked })}
                        className="rounded border-slate-300"
                      />
                      <label htmlFor={`cc-home-${idx}`} className="font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                        Home Pickup
                      </label>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeCollectionCentre(idx)}
                        className="px-2.5 py-1.5 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
