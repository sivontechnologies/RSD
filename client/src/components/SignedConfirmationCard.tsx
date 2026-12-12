import { Check, Download, ExternalLink, Lock, ShieldCheck } from 'lucide-react';
import {
  RAWAT_STUDIO_BRAND,
  type AgreementPublicView,
} from '@rawat-studio/shared';
import { getPublicSignedPdfUrl } from '../services/signingApi';

interface SignedConfirmationCardProps {
  agreement: AgreementPublicView;
  justSigned: boolean;
}

function formatExecutedTime(iso: string | null): string {
  if (!iso) return 'Recorded';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(d);
}

export function SignedConfirmationCard({
  agreement,
  justSigned,
}: SignedConfirmationCardProps) {
  const downloadUrl = getPublicSignedPdfUrl(agreement.token, false);
  const inlineUrl = getPublicSignedPdfUrl(agreement.token, true);

  return (
    <section className="animate-reveal mx-auto mb-8 w-full max-w-3xl border border-[#B89655]/45 bg-white p-6 sm:p-9 shadow-[0_14px_40px_-16px_rgba(17,24,39,0.08)]">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-emerald-800/25 bg-emerald-950/[0.05] text-emerald-800">
            <Check className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B89655]">
              {justSigned
                ? `${RAWAT_STUDIO_BRAND.name} • Execution Confirmed`
                : `${RAWAT_STUDIO_BRAND.name} • Executed Record`}
            </p>
            <h2 className="font-editorial text-2xl font-semibold text-[#111827] sm:text-3xl">
              {justSigned
                ? 'Thank You — Agreement Signed & Locked'
                : 'This Agreement Has Been Signed & Locked'}
            </h2>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#374151]">
          <Lock className="h-3 w-3 text-[#B89655]" />
          Read-Only Archive
        </span>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-[#4B5563]">
        An official, high-resolution PDF copy bearing your digital signature and{' '}
        {RAWAT_STUDIO_BRAND.name}’s cryptographic audit stamp is ready for your
        records. This signing link is permanently locked against modification.
      </p>

      {/* Audit Metadata Strip */}
      <div className="mt-5 grid grid-cols-1 gap-3 border border-[#E5E2DC] bg-[#FAF9F6] p-4 text-xs sm:grid-cols-4">
        <div>
          <span className="block text-[10px] uppercase tracking-[0.16em] text-[#6B7280]">
            Reference
          </span>
          <span className="mt-0.5 block font-mono font-medium text-[#111827]">
            {agreement.referenceNumber}
          </span>
        </div>
        <div>
          <span className="block text-[10px] uppercase tracking-[0.16em] text-[#8A6D34]">
            Contract Value
          </span>
          <span className="mt-0.5 block font-semibold text-[#111827]">
            {agreement.contractValue}
          </span>
        </div>
        <div>
          <span className="block text-[10px] uppercase tracking-[0.16em] text-[#6B7280]">
            Executed At
          </span>
          <span className="mt-0.5 block font-medium text-[#111827]">
            {formatExecutedTime(agreement.signedAt)}
          </span>
        </div>
        <div>
          <span className="block text-[10px] uppercase tracking-[0.16em] text-[#6B7280]">
            SHA-256 Digest
          </span>
          <span
            title={agreement.documentHash || ''}
            className="mt-0.5 block truncate font-mono text-[11px] text-[#374151]"
          >
            {agreement.documentHash
              ? `${agreement.documentHash.slice(0, 16)}...`
              : 'Verified'}
          </span>
        </div>
      </div>

      {/* PDF Download Actions */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <a
          href={downloadUrl}
          className="inline-flex items-center gap-2 bg-[#111827] px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF9F6] transition-colors hover:bg-[#1F2937]"
        >
          <Download className="h-3.5 w-3.5 text-[#C5A059]" />
          <span>Download Signed PDF</span>
        </a>

        <a
          href={inlineUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 border border-[#E5E2DC] bg-white px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#111827] transition-colors hover:border-[#111827]"
        >
          <span>Preview PDF</span>
          <ExternalLink className="h-3.5 w-3.5 text-[#6B7280]" />
        </a>

        <span className="ml-auto hidden items-center gap-1.5 text-[11px] text-emerald-800 md:inline-flex">
          <ShieldCheck className="h-3.5 w-3.5" />
          Audit Trail Recorded
        </span>
      </div>
    </section>
  );
}
