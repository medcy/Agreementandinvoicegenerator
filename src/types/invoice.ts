export interface InvoiceClientInfo {
  customerName: string;
  address: string;
  branches: string;
  contactPerson: string;
  email: string;
  phone: string;
  gstin: string;
  state: string;
}

export interface InvoiceMeta {
  invoiceNo: string;
  invoiceDate: string;
  servicePeriod: string;
  dueDate: string;
  placeOfSupply: string;
  reverseCharge: string;
  referenceNo: string;
}

export interface InvoiceItem {
  id: string;
  sNo: number;
  selectedServices?: string[];
  description: string;
  qty: string;
  rate: number;
  taxableValue: number;
  gstPercent: number;
  gstAmount: number;
  totalAmount: number;
}

export interface InvoicePaymentDetails {
  bankName: string;
  accountName: string;
  accountNumber: string;
  ifscCode: string;
  upiId: string;
}

export interface InvoiceTotals {
  subtotal: number;
  cgstPercent: number;
  cgstAmount: number;
  sgstPercent: number;
  sgstAmount: number;
  totalAmount: number;
  amountInWords: string;
}

export type CompanyProfileId = 'medcy' | 'ottobon';

export interface ClientDirectoryEntry {
  id: string;
  organizationName: string;
  contactPerson: string;
  phone: string;
  email: string;
  billingAddress: string;
}

export interface CompanyProfile {
  id: CompanyProfileId;
  companyName: string;
  subtitle: string;
  headerTitle: string;
  logoPath: string;
  email: string;
  phone: string;
  website?: string;
  address: string;
  tagline?: string;
  motto?: string;
  signatoryFor: string;
  hasOfficialStamp: boolean;
  authorizedSignaturePath: string;
  stampSignaturePath?: string;
  paymentDetails: InvoicePaymentDetails;
}

export interface CompanyProfileOverride {
  logoPath?: string;
  website?: string;
}

export type CompanyProfileOverrides = Partial<Record<CompanyProfileId, CompanyProfileOverride>>;

export interface InvoiceProviderDetails {
  brandName: string;
  companyName: string;
  logoPath?: string;
  tagline?: string;
  subTagline?: string;
  email: string;
  phone: string;
  website?: string;
  address: string;
}

export interface InvoiceData {
  id: string;
  companyId?: CompanyProfileId;
  clientInfo: InvoiceClientInfo;
  meta: InvoiceMeta;
  items: InvoiceItem[];
  paymentDetails: InvoicePaymentDetails;
  totals: InvoiceTotals;
  provider: InvoiceProviderDetails;
  notes: string[];
  terms: string[];
  signatoryFor: string;
  signatoryTitle: string;
  showStamp: boolean;
  showCustomerSignature?: boolean;
  customerSignatoryLabel?: string;
  customerSignatoryTitle?: string;
  customerSignatureData?: string;
  updatedAt?: string;
}

