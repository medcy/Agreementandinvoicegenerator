import type {
  ClientDirectoryEntry,
  CompanyProfileId,
  InvoiceClientInfo,
  InvoiceData
} from '../types/invoice';

export const OTTOBON_CLIENT_DIRECTORY: ClientDirectoryEntry[] = [
  {
    id: 'sri-basara-leads-school',
    organizationName: 'Sri Basara Leads School',
    contactPerson: 'Pudi Ramesh',
    phone: '+91 9985577636',
    email: 'sribasaralis@gmail.com',
    billingAddress:
      'Thagarapuvalasa, Balaji Nagar, Bheemunipatnam, Andhra Pradesh 531162.'
  },
  {
    id: 'sri-basara-defence-academy',
    organizationName: 'Sri Basara Defence Academy',
    contactPerson: 'Pudi Ramesh',
    phone: '+91 9985577636',
    email: 'sribasaradefenceacademy@gmail.com',
    billingAddress:
      'Thagarapuvalasa, Balaji Nagar, Bheemunipatnam, Andhra Pradesh 531162.'
  },
  {
    id: 'bansal-junior-college',
    organizationName: 'Bansal Junior College',
    contactPerson: 'Satish Guntreddi',
    phone: '+91 8919116433',
    email: 'bansalclassesvizag@gmail.com',
    billingAddress:
      '49-52-5, Sankara Matam Rd, beside Karnataka Bank, near Reliance Fresh, Santhipuram, Akkayyapalem, Visakhapatnam, Andhra Pradesh 530016.'
  },
  {
    id: 'vizag-sainik-academy',
    organizationName: 'Vizag Sainik Academy',
    contactPerson: 'Bhaskar Gembali',
    phone: '+91 8466934345',
    email: 'vizagsainikacademy@gmail.com',
    billingAddress:
      '51-9-32/42/A2, Jayabheri Double Road, beside Mr.Diet, near Satyam Junction, Eenadu Down, Maddilapalem, Visakhapatnam, Andhra Pradesh 530013.'
  }
];

export const MEDCY_CLIENT_DIRECTORY: ClientDirectoryEntry[] = [
  {
    id: 'kishore-bhavana-clinic',
    organizationName: 'Kishore Bhavana Clinic',
    contactPerson: 'Meragani Kishore & D.G. Bhavana',
    phone: '+91 7659837899 & +91 9441753752',
    email: 'meraganikishore@gmail.com',
    billingAddress:
      'Simhaprabha Residency, Flat no 201, 1-68-32, MIG 1/34, Sector 3, MVP Colony, Visakhapatnam, Andhra Pradesh 530017'
  }
];

export const CLIENT_DIRECTORIES_BY_COMPANY: Partial<
  Record<CompanyProfileId, ClientDirectoryEntry[]>
> = {
  medcy: MEDCY_CLIENT_DIRECTORY,
  ottobon: OTTOBON_CLIENT_DIRECTORY
};

/**
 * Returns the saved client directory entries for the given company profile.
 */
export function getClientDirectory(
  companyId?: CompanyProfileId
): ClientDirectoryEntry[] {
  if (!companyId) return [];
  return CLIENT_DIRECTORIES_BY_COMPANY[companyId] ?? [];
}

/**
 * Finds the directory client that currently matches the invoice's Bill To details.
 */
export function findSelectedClient(
  clientInfo: InvoiceClientInfo,
  clients: ClientDirectoryEntry[]
): ClientDirectoryEntry | undefined {
  const norm = (val?: string) => (val || '').trim().toLowerCase();
  const name = norm(clientInfo.customerName);
  const contact = norm(clientInfo.contactPerson);
  const phone = norm(clientInfo.phone);
  const email = norm(clientInfo.email);
  const address = norm(clientInfo.address);

  if (!name) return undefined;

  return clients.find(
    (client) =>
      norm(client.organizationName) === name &&
      norm(client.contactPerson) === contact &&
      norm(client.phone) === phone &&
      norm(client.email) === email &&
      norm(client.billingAddress) === address
  );
}

/**
 * Populates the invoice's Bill To section from a directory client without
 * inventing unprovided fields (branches, GSTIN, state) or altering provider details.
 */
export function applyClientToInvoice(
  doc: InvoiceData,
  client: ClientDirectoryEntry
): InvoiceData {
  const prevDefaultLabel = doc.clientInfo.customerName
    ? `For ${doc.clientInfo.customerName}`
    : '';
  const shouldSyncSignatoryLabel =
    !doc.customerSignatoryLabel ||
    doc.customerSignatoryLabel === 'For Vizag IVF Centre' ||
    doc.customerSignatoryLabel === prevDefaultLabel;

  return {
    ...doc,
    clientInfo: {
      ...doc.clientInfo,
      customerName: client.organizationName,
      address: client.billingAddress,
      contactPerson: client.contactPerson,
      phone: client.phone,
      email: client.email
    },
    customerSignatoryLabel: shouldSyncSignatoryLabel
      ? `For ${client.organizationName}`
      : doc.customerSignatoryLabel
  };
}
