import { useState, type FormEvent } from 'react';
import {
  Check,
  Compass,
  Copy,
  ExternalLink,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import {
  RAWAT_STUDIO_AGREEMENT_TEMPLATE,
  RAWAT_STUDIO_BRAND,
  formatAgreementDate,
  getTodayISODate,
  parseAgreementPlaceholders,
  type AgreementRecord,
} from '@rawat-studio/shared';
import {
  buildClientShareLink,
  createAgreementApi,
} from '../services/adminApi';

interface NewAgreementDrawerProps {
  open: boolean;
  onClose: () => void;
  onCreated: (record: AgreementRecord) => void;
  onCopyLink: (url: string, clientName: string) => void;
}

export function NewAgreementDrawer({
  open,
  onClose,
  onCreated,
  onCopyLink,
}: NewAgreementDrawerProps) {
  const [clientName, setClientName] = useState('');
  const [agreementDate, setAgreementDate] = useState(getTodayISODate());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdRecord, setCreatedRecord] = useState<AgreementRecord | null>(
    null
  );
  const [copiedJustNow, setCopiedJustNow] = useState(false);

  if (!open) return null;

  function resetAndClose() {
    setClientName('');
    setAgreementDate(getTodayISODate());
    setError(null);
    setCreatedRecord(null);
    setCopiedJustNow(false);
    onClose();
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const { agreement } = await createAgreementApi({
        client_name: clientName,
        agreement_date: agreementDate,
      });
      setCreatedRecord(agreement);
      onCreated(agreement);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to create agreement'
      );
    } finally {
      setSubmitting(false);
    }
  }

  const previewClient = clientName.trim() || '[Client Name]';
  const previewPreamble = parseAgreementPlaceholders(
    RAWAT_STUDIO_AGREEMENT_TEMPLATE.preamble,
    {
      client_name: previewClient,
      agreement_date: agreementDate || getTodayISODate(),
    }
  );

  const generatedLink = createdRecord
    ? buildClientShareLink(createdRecord.token, createdRecord.signUrl)
    : '';

  const waShareUrl = createdRecord
    ? `https://wa.me/?text=${encodeURIComponent(
        `Hello ${createdRecord.clientName},\n\nGreetings from *${RAWAT_STUDIO_BRAND.name}*.\nPlease review and digitally sign your interior & architectural design agreement here:\n${generatedLink}`
      )}`
    : '';

  return (
    <div className="animate-backdrop fixed inset-0 z-40 flex justify-end bg-black/55 backdrop-blur-xs">
      <div className="animate-drawer-in relative flex h-full w-full max-w-lg flex-col border-l border-black/10 dark:border-white/10 bg-[#FAF8F4] dark:bg-[#101622] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-black/[0.07] dark:border-white/[0.08] bg-white/85 dark:bg-[#141C2B] px-6 py-5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#B89249] dark:text-[#E5C17B]">
              <Compass className="h-3.5 w-3.5" />
              <span>{RAWAT_STUDIO_BRAND.name}</span>
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
              {createdRecord
                ? 'Client Signing Link Ready'
                : 'New Design Consultancy Agreement'}
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="rounded-xl border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.05] p-2 text-slate-500 dark:text-slate-400 transition-colors hover:border-[#C5A059] hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {!createdRecord ? (
            <form
              id="create-agreement-form"
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              <div>
                <label
                  htmlFor="client-name-input"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Client Name / Project Owner *
                </label>
                <input
                  id="client-name-input"
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g., Rajesh Sharma — Villa Interior"
                  autoFocus
                  required
                  className="mt-2 w-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0B0F17] px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20 focus:outline-none transition-all"
                />
                <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  Injected automatically into{' '}
                  <code className="rounded bg-black/[0.06] dark:bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-800 dark:text-slate-200">
                    {'{{client_name}}'}
                  </code>{' '}
                  across all agreement clauses.
                </p>
              </div>

              <div>
                <label
                  htmlFor="agreement-date-input"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Effective Agreement Date *
                </label>
                <input
                  id="agreement-date-input"
                  type="date"
                  value={agreementDate}
                  onChange={(e) => setAgreementDate(e.target.value)}
                  required
                  className="mt-2 w-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0B0F17] px-4 py-3 text-sm text-slate-900 dark:text-white focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20 focus:outline-none transition-all"
                />
                <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  Formatted on contract sheet as{' '}
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formatAgreementDate(agreementDate)}
                  </span>
                  .
                </p>
              </div>

              {/* Live Preview Card */}
              <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#141C2B] p-5 shadow-2xs">
                <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.07] pb-2.5">
                  <span className="text-[11px] font-semibold text-[#B89249] dark:text-[#E5C17B]">
                    Live Contract Preview
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    v{RAWAT_STUDIO_AGREEMENT_TEMPLATE.version} •{' '}
                    {RAWAT_STUDIO_AGREEMENT_TEMPLATE.clauses.length} Clauses
                  </span>
                </div>
                <p className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
                  {RAWAT_STUDIO_AGREEMENT_TEMPLATE.title}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  “{previewPreamble}”
                </p>
              </div>

              {error && (
                <div className="animate-scale-reveal rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-300">
                  {error}
                </div>
              )}
            </form>
          ) : (
            <div className="animate-scale-reveal space-y-5">
              <div className="rounded-2xl border border-[#C5A059]/45 bg-white dark:bg-[#141C2B] p-6 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#B89249] dark:text-[#E5C17B]">
                  <Sparkles className="h-4 w-4 text-[#C5A059]" />
                  <span>Agreement Link Generated</span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
                  {createdRecord.clientName}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Effective {formatAgreementDate(createdRecord.agreementDate)} •
                  Ref{' '}
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                    {createdRecord.referenceNumber}
                  </span>
                </p>

                <div className="mt-5">
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Shareable Client Signing Link (Zero OTP)
                  </label>
                  <div className="mt-2 flex items-stretch overflow-hidden rounded-xl border border-black/10 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F17]">
                    <input
                      type="text"
                      readOnly
                      value={generatedLink}
                      className="w-full bg-transparent px-3.5 py-2.5 font-mono text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onCopyLink(generatedLink, createdRecord.clientName);
                        setCopiedJustNow(true);
                        setTimeout(() => setCopiedJustNow(false), 2000);
                      }}
                      className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#C5A059] to-[#B38E46] px-4 font-display text-xs font-bold text-[#0A0E17] hover:brightness-105 transition-all shrink-0 cursor-pointer"
                    >
                      {copiedJustNow ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 pt-1">
                  <a
                    href={waShareUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 transition-colors hover:bg-emerald-500/20"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href={generatedLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-black/10 dark:border-white/10 bg-slate-50 dark:bg-white/[0.05] px-3 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors hover:border-[#C5A059]"
                  >
                    <span>Open Link</span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#C5A059]" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="border-t border-black/[0.07] dark:border-white/[0.08] bg-white/85 dark:bg-[#141C2B] px-6 py-4">
          {!createdRecord ? (
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={resetAndClose}
                className="rounded-xl border border-black/10 dark:border-white/10 bg-transparent px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-slate-400 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="create-agreement-form"
                disabled={submitting}
                className="btn-shimmer rounded-xl bg-gradient-to-r from-[#C5A059] to-[#B38E46] px-5 py-2.5 font-display text-xs font-bold tracking-wide text-[#0A0E17] shadow-sm hover:brightness-105 disabled:opacity-60 transition-all cursor-pointer"
              >
                {submitting ? 'Generating...' : 'Generate Signing Link'}
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setClientName('');
                  setAgreementDate(getTodayISODate());
                  setCreatedRecord(null);
                }}
                className="rounded-xl border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#C5A059] transition-colors cursor-pointer"
              >
                Create Another
              </button>
              <button
                type="button"
                onClick={resetAndClose}
                className="rounded-xl bg-gradient-to-r from-[#C5A059] to-[#B38E46] px-6 py-2.5 font-display text-xs font-bold text-[#0A0E17] hover:brightness-105 transition-all cursor-pointer"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
