import { getAgreementTemplateByType } from './agreementTemplate';
import type {
  AgreementTemplateDefinition,
  AgreementType,
  RenderedAgreementDocument,
} from './types';

export interface PlaceholderValues {
  client_name: string;
  agreement_date: string;
  contract_value: string;
}

/**
 * Formats a raw numeric or currency string cleanly in Indian Rupees (INR).
 * Examples:
 *   "450000"         -> "₹4,50,000"
 *   "4,50,000"       -> "₹4,50,000"
 *   "₹ 1250000"      -> "₹12,50,000"
 *   "₹850 / sq.ft"   -> "₹850 / sq.ft" (preserves custom rate unit strings)
 */
export function formatContractValue(rawValue: string): string {
  const trimmed = (rawValue || '').trim();
  if (!trimmed) {
    return 'As Mutually Agreed';
  }

  // Strip optional leading ₹ / Rs. / INR and commas to see if pure number
  const stripped = trimmed
    .replace(/^(?:₹|rs\.?|inr)\s*/i, '')
    .replace(/,/g, '')
    .trim();

  if (/^\d+(\.\d{1,2})?$/.test(stripped)) {
    const num = Number(stripped);
    if (!Number.isNaN(num)) {
      const hasDecimals = stripped.includes('.');
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: hasDecimals ? 2 : 0,
        maximumFractionDigits: 2,
      }).format(num);
    }
  }

  // If user wrote e.g. "450000 + GST" or "850/sqft" without ₹, prepend ₹ if starts with digit
  if (/^\d/.test(trimmed)) {
    return `₹${trimmed}`;
  }

  return trimmed;
}

/**
 * Formats an ISO date string (YYYY-MM-DD) into a refined editorial date
 * e.g. "2026-12-12" -> "December 12, 2026"
 */
export function formatAgreementDate(isoDate: string): string {
  const trimmed = isoDate.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    return trimmed;
  }

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);

  const date = new Date(Date.UTC(year, monthIndex, day));
  if (Number.isNaN(date.getTime())) {
    return trimmed;
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/**
 * Returns today's local date formatted as YYYY-MM-DD
 */
export function getTodayISODate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Replaces all occurrences of {{client_name}}, {{agreement_date}}, and {{contract_value}}
 */
export function parseAgreementPlaceholders(
  text: string,
  values: PlaceholderValues
): string {
  const formattedDate = formatAgreementDate(values.agreement_date);
  const cleanClientName = values.client_name.trim();
  const formattedValue = formatContractValue(values.contract_value);

  return text
    .replace(/\{\{\s*client_name\s*\}\}/gi, cleanClientName)
    .replace(/\{\{\s*agreement_date\s*\}\}/gi, formattedDate)
    .replace(/\{\{\s*contract_value\s*\}\}/gi, formattedValue);
}

/**
 * Renders the chosen Rawat Studio Design agreement template (client or contractor)
 * with all placeholders injected.
 */
export function renderAgreementDocument(
  values: PlaceholderValues,
  referenceNumber: string,
  typeOrTemplate:
    | AgreementType
    | AgreementTemplateDefinition = 'client'
): RenderedAgreementDocument {
  const template =
    typeof typeOrTemplate === 'string'
      ? getAgreementTemplateByType(typeOrTemplate)
      : typeOrTemplate;

  const formattedDate = formatAgreementDate(values.agreement_date);
  const cleanClientName = values.client_name.trim();
  const formattedValue = formatContractValue(values.contract_value);

  const normalizedValues: PlaceholderValues = {
    client_name: cleanClientName,
    agreement_date: values.agreement_date,
    contract_value: formattedValue,
  };

  return {
    type: template.type,
    version: template.version,
    referenceNumber,
    studioName: template.studioName,
    studioTagline: template.studioTagline,
    title: parseAgreementPlaceholders(template.title, normalizedValues),
    subtitle: parseAgreementPlaceholders(template.subtitle, normalizedValues),
    partyRoleLabel: template.partyRoleLabel,
    signatureRoleLabel: template.signatureRoleLabel,
    clientName: cleanClientName,
    contractValue: formattedValue,
    formattedDate,
    rawDate: values.agreement_date,
    preamble: parseAgreementPlaceholders(template.preamble, normalizedValues),
    clauses: template.clauses.map((clause) => ({
      number: clause.number,
      heading: parseAgreementPlaceholders(clause.heading, normalizedValues),
      paragraphs: clause.paragraphs.map((p) =>
        parseAgreementPlaceholders(p, normalizedValues)
      ),
    })),
    acknowledgment: parseAgreementPlaceholders(
      template.acknowledgment,
      normalizedValues
    ),
    studioRepresentative: { ...template.studioRepresentative },
  };
}
