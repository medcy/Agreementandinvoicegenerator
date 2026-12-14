export const INVOICE_SERVICE_OPTIONS = [
  'Google Business Profile Management',
  'Website Design and Development',
  'SEO',
  'Social Media Management'
] as const;

export type InvoiceServiceOption = (typeof INVOICE_SERVICE_OPTIONS)[number];

const BUILTIN_DEFAULT_DESCRIPTIONS = new Set([
  '',
  'Website Development & Maintenance, \nLocal SEO & Google Business Profile Management, Ads Management',
  'Digital Marketing & Social Media Management Services'
]);

/**
 * Deduplicates and orders selected services according to INVOICE_SERVICE_OPTIONS.
 */
export function normalizeSelectedServices(services: string[]): InvoiceServiceOption[] {
  const chosen = new Set(services);
  return INVOICE_SERVICE_OPTIONS.filter((opt) => chosen.has(opt));
}

/**
 * Joins normalized services into a comma-separated description string.
 */
export function formatSelectedServices(services: string[]): string {
  return normalizeSelectedServices(services).join(', ');
}

/**
 * Updates the Description of Service text when services are toggled while
 * preserving manual user additions/edits wherever possible.
 */
export function syncDescriptionWithServices(
  currentDescription: string,
  prevSelected: string[],
  nextSelected: string[]
): string {
  const prevNorm = normalizeSelectedServices(prevSelected);
  const nextNorm = normalizeSelectedServices(nextSelected);
  const prevAuto = prevNorm.join(', ');
  const nextAuto = nextNorm.join(', ');
  const trimmed = currentDescription.trim();

  // If empty, untouched built-in sample/default text, or exact match with previous auto-generated list
  if (
    prevNorm.length === 0 && BUILTIN_DEFAULT_DESCRIPTIONS.has(currentDescription)
  ) {
    return nextAuto;
  }

  if (!trimmed || trimmed === prevAuto) {
    return nextAuto;
  }

  // If the previous auto-generated string is intact inside manual edits, swap it cleanly
  if (prevAuto && currentDescription.includes(prevAuto)) {
    const replaced = currentDescription.replace(prevAuto, nextAuto);
    return replaced.replace(/^[,\s]+|[,\s]+$/g, '').replace(/\s*\n\s*\n\s*/g, '\n');
  }

  // Fallback for manual edits where the user altered the generated list:
  // remove deselected canonical services and append newly added ones without duplicates.
  const removed = prevNorm.filter((svc) => !nextNorm.includes(svc));
  let updated = currentDescription;

  for (const svc of removed) {
    const escaped = svc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    updated = updated.replace(new RegExp(`(?:,\\s*)?${escaped}(?:\\s*,)?`, 'g'), (match) =>
      match.startsWith(',') && match.endsWith(',') ? ', ' : ''
    );
  }

  updated = updated.replace(/^[,\s]+|[,\s]+$/g, '').replace(/,\s*,+/g, ', ');

  const added = nextNorm.filter(
    (svc) => !updated.toLowerCase().includes(svc.toLowerCase())
  );

  if (added.length === 0) {
    return updated;
  }

  return updated ? `${updated}, ${added.join(', ')}` : added.join(', ');
}
