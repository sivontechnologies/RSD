import { RAWAT_STUDIO_AGREEMENT_TEMPLATE } from './agreementTemplate';
import type {
  AgreementTemplateDefinition,
  RenderedAgreementDocument,
} from './types';

export interface PlaceholderValues {
  client_name: string;
  agreement_date: string;
}

/**
 * Formats an ISO date string (YYYY-MM-DD) into a refined editorial date
 * e.g. "2026-12-08" -> "December 8, 2026"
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
 * Replaces all occurrences of {{client_name}} and {{agreement_date}}
 * (case-insensitive, tolerant of whitespace inside braces).
 */
export function parseAgreementPlaceholders(
  text: string,
  values: PlaceholderValues
): string {
  const formattedDate = formatAgreementDate(values.agreement_date);
  const cleanClientName = values.client_name.trim();

  return text
    .replace(/\{\{\s*client_name\s*\}\}/gi, cleanClientName)
    .replace(/\{\{\s*agreement_date\s*\}\}/gi, formattedDate);
}

/**
 * Renders the full Rawat Studio agreement template with placeholders injected.
 */
export function renderAgreementDocument(
  values: PlaceholderValues,
  referenceNumber: string,
  template: AgreementTemplateDefinition = RAWAT_STUDIO_AGREEMENT_TEMPLATE
): RenderedAgreementDocument {
  const formattedDate = formatAgreementDate(values.agreement_date);
  const cleanClientName = values.client_name.trim();

  return {
    version: template.version,
    referenceNumber,
    studioName: template.studioName,
    studioTagline: template.studioTagline,
    title: parseAgreementPlaceholders(template.title, values),
    subtitle: parseAgreementPlaceholders(template.subtitle, values),
    clientName: cleanClientName,
    formattedDate,
    rawDate: values.agreement_date,
    preamble: parseAgreementPlaceholders(template.preamble, values),
    clauses: template.clauses.map((clause) => ({
      number: clause.number,
      heading: parseAgreementPlaceholders(clause.heading, values),
      paragraphs: clause.paragraphs.map((p) =>
        parseAgreementPlaceholders(p, values)
      ),
    })),
    acknowledgment: parseAgreementPlaceholders(template.acknowledgment, values),
    studioRepresentative: { ...template.studioRepresentative },
  };
}
