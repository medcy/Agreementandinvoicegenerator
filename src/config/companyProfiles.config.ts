import type {
  CompanyProfile,
  CompanyProfileId,
  CompanyProfileOverrides,
  InvoiceData,
  InvoiceProviderDetails
} from '../types/invoice';

export const DEFAULT_COMPANY_ID: CompanyProfileId = 'medcy';

export const COMPANY_OVERRIDES_STORAGE_KEY = 'sbloom_company_profile_overrides_v1';

export const COMPANY_PROFILES: Record<CompanyProfileId, CompanyProfile> = {
  medcy: {
    id: 'medcy',
    companyName: 'Medcy Health Tech Pvt Ltd',
    subtitle: 'Digital Marketing Services (SBLOOM)',
    headerTitle: 'DIGITAL MARKETING SERVICES (SBLOOM)',
    logoPath: '/logos/medcy-logo.png',
    email: 'hr@medcytech.com',
    phone: '+91 9989978418',
    website: undefined,
    address:
      'Q887+M98 Health City Chinnagadili, Plot 9A, Chinna Gadhili, Arilova, Visakhapatnam, Andhra Pradesh 530040',
    tagline: 'AI-NATIVE HEALTHCARE SOLUTIONS FOR A BRIGHTER TOMORROW',
    motto: 'ATTRACT • ENGAGE • GROW',
    signatoryFor: 'For Medcy Health Tech Pvt Ltd',
    hasOfficialStamp: true,
    authorizedSignaturePath: '/invoice-signature.png',
    stampSignaturePath: '/invoice-authorized-sign.png',
    paymentDetails: {
      bankName: 'ICICI',
      accountName: 'MEDCY HEALTH TECH PRIVATE LIMITED',
      accountNumber: '631605013978',
      ifscCode: 'ICIC0006316',
      upiId: 'medcy89522.ibz@icici'
    }
  },
  ottobon: {
    id: 'ottobon',
    companyName: 'Ottobon',
    subtitle: 'Digital Marketing Services (SBLOOM)',
    headerTitle: 'DIGITAL MARKETING SERVICES (SBLOOM)',
    logoPath: '/logos/ottobon-logo.png',
    email: 'academy@ottobon.in',
    phone: '7672024272',
    website: 'marketing.ottobon.in',
    address:
      'A Square Business Center, Waltair Main Rd, next to Lifestyle Stores, Suite: 102, Ram Nagar, Visakhapatnam, Andhra Pradesh 530002',
    tagline: undefined,
    motto: 'ATTRACT • ENGAGE • GROW',
    signatoryFor: 'For Ottobon Prof Svc Pvt Ltd',
    hasOfficialStamp: false,
    authorizedSignaturePath: '/logos/ottobon-signature.png',
    paymentDetails: {
      bankName: 'ICICI',
      accountName: 'OTTOBON PROF SVC PRIVATE LIMITED',
      accountNumber: '631605013907',
      ifscCode: 'ICIC0006316',
      upiId: 'ottobonprofsvcprivatelimited.ibz@icici'
    }
  }
};

export const COMPANY_PROFILE_LIST: CompanyProfile[] = [
  COMPANY_PROFILES.medcy,
  COMPANY_PROFILES.ottobon
];

export function formatWebsiteDisplay(website?: string): string {
  if (!website) return '';
  return website.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
}

export function loadCompanyProfileOverrides(): CompanyProfileOverrides {
  try {
    const raw = localStorage.getItem(COMPANY_OVERRIDES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (err) {
    console.error('Failed to parse company profile overrides:', err);
    return {};
  }
}

export function saveCompanyProfileOverrides(overrides: CompanyProfileOverrides): void {
  try {
    localStorage.setItem(COMPANY_OVERRIDES_STORAGE_KEY, JSON.stringify(overrides));
  } catch (err) {
    console.error('Failed to save company profile overrides:', err);
  }
}

export function getCompanyProfile(
  companyId?: CompanyProfileId,
  overrides?: CompanyProfileOverrides
): CompanyProfile {
  const resolvedId: CompanyProfileId =
    companyId && companyId in COMPANY_PROFILES ? companyId : DEFAULT_COMPANY_ID;
  const base = COMPANY_PROFILES[resolvedId];
  const override = overrides?.[resolvedId];

  const resolvedWebsite =
    override?.website !== undefined
      ? override.website.trim() || undefined
      : base.website;

  return {
    ...base,
    logoPath: override?.logoPath || base.logoPath,
    website: resolvedWebsite
  };
}

export function toInvoiceProviderDetails(profile: CompanyProfile): InvoiceProviderDetails {
  return {
    brandName: profile.headerTitle,
    companyName: profile.companyName,
    logoPath: profile.logoPath,
    tagline: profile.tagline || '',
    subTagline: profile.subtitle,
    email: profile.email,
    phone: profile.phone,
    website: profile.website || '',
    address: profile.address
  };
}

const KNOWN_DEFAULT_SIGNATORIES = new Set([
  ...COMPANY_PROFILE_LIST.map((profile) => profile.signatoryFor),
  'For Ottobon'
]);

const KNOWN_COMPANY_EMAILS = COMPANY_PROFILE_LIST.map((profile) => profile.email);

export function getDefaultQueryNote(email: string): string {
  return `3. For any queries, please contact us at ${email}.`;
}

export function syncNotesContactEmail(notes: string[], targetEmail: string): string[] {
  return notes.map((note) => {
    let updated = note;
    for (const email of KNOWN_COMPANY_EMAILS) {
      if (email !== targetEmail && updated.includes(email)) {
        updated = updated.split(email).join(targetEmail);
      }
    }
    return updated;
  });
}

export function applyCompanyProfileToInvoice(
  doc: InvoiceData,
  companyId: CompanyProfileId,
  overrides?: CompanyProfileOverrides
): InvoiceData {
  const profile = getCompanyProfile(companyId, overrides);
  const shouldUpdateSignatory =
    !doc.signatoryFor || KNOWN_DEFAULT_SIGNATORIES.has(doc.signatoryFor);

  return {
    ...doc,
    companyId: profile.id,
    provider: toInvoiceProviderDetails(profile),
    paymentDetails: { ...profile.paymentDetails },
    notes: syncNotesContactEmail(doc.notes, profile.email),
    signatoryFor: shouldUpdateSignatory ? profile.signatoryFor : doc.signatoryFor
  };
}
