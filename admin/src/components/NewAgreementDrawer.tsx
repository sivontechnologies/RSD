import { useState, type FormEvent } from 'react';
import {
  Briefcase,
  Check,
  Compass,
  Copy,
  ExternalLink,
  HardHat,
  IndianRupee,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import {
  RAWAT_STUDIO_BRAND,
  formatAgreementDate,
  formatContractValue,
  getAgreementTemplateByType,
  getTodayISODate,
  parseAgreementPlaceholders,
  type AgreementRecord,
  type AgreementType,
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
  const [agreementType, setAgreementType] = useState<AgreementType>('client');
  const [clientName, setClientName] = useState('');
  const [contractValue, setContractValue] = useState('');
  const [agreementDate, setAgreementDate] = useState(getTodayISODate());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdRecord, setCreatedRecord] = useState<AgreementRecord | null>(
    null
  );
  const [copiedJustNow, setCopiedJustNow] = useState(false);

  if (!open) return null;

  const activeTemplate = getAgreementTemplateByType(agreementType);
  const isContractor = agreementType === 'contractor';

  function resetAndClose() {
    setAgreementType('client');
    setClientName('');
    setContractValue('');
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
        agreement_type: agreementType,
        client_name: clientName,
        contract_value: contractValue,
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

  const previewParty =
    clientName.trim() ||
    (isContractor ? '[Contractor / Vendor Name]' : '[Client Name]');
  const previewValue = contractValue.trim()
    ? formatContractValue(contractValue)
    : '₹[Contract Value]';

  const previewPreamble = parseAgreementPlaceholders(activeTemplate.preamble, {
    client_name: previewParty,
    contract_value: previewValue,
    agreement_date: agreementDate || getTodayISODate(),
  });

  const generatedLink = createdRecord
    ? buildClientShareLink(createdRecord.token, createdRecord.signUrl)
    : '';

  const waShareUrl = createdRecord
    ? `https://wa.me/?text=${encodeURIComponent(
        createdRecord.agreementType === 'contractor'
          ? `Hello ${createdRecord.clientName},\n\nGreetings from *${RAWAT_STUDIO_BRAND.name}*.\nPlease review and digitally sign your Contractor Work Order & Execution Agreement (Value: *${createdRecord.contractValue}*) here:\n${generatedLink}`
          : `Hello ${createdRecord.clientName},\n\nGreetings from *${RAWAT_STUDIO_BRAND.name}*.\nPlease review and digitally sign your Project Agreement (Value: *${createdRecord.contractValue}*) here:\n${generatedLink}`
      )}`
    : '';

  return (
    <div className="animate-backdrop fixed inset-0 z-40 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="animate-drawer-in relative flex h-full w-full max-w-lg flex-col border-l border-white/10 bg-[#101622] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#141C2B] px-6 py-5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#E5C17B]">
              <Compass className="h-3.5 w-3.5" />
              <span>{RAWAT_STUDIO_BRAND.name}</span>
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-white">
              {createdRecord
                ? 'Signing Link Ready'
                : isContractor
                  ? 'New Contractor Work Order'
                  : 'New Client Agreement'}
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="rounded-xl border border-white/10 bg-white/[0.05] p-2 text-slate-400 transition-colors hover:border-[#C5A059] hover:text-white cursor-pointer"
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
              {/* Agreement Type Selector: Client vs Contractor */}
              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Select Agreement Type *
                </label>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setAgreementType('client')}
                    className={`flex flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                      !isContractor
                        ? 'border-[#C5A059] bg-[#C5A059]/15 ring-1 ring-[#C5A059]'
                        : 'border-white/10 bg-[#0B0F17]/70 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Briefcase
                        className={`h-4 w-4 ${
                          !isContractor ? 'text-[#E5C17B]' : 'text-slate-400'
                        }`}
                      />
                      <span className="text-xs font-bold text-white">
                        Client Agreement
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      For Property Owner / Client Commission
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAgreementType('contractor')}
                    className={`flex flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                      isContractor
                        ? 'border-[#C5A059] bg-[#C5A059]/15 ring-1 ring-[#C5A059]'
                        : 'border-white/10 bg-[#0B0F17]/70 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <HardHat
                        className={`h-4 w-4 ${
                          isContractor ? 'text-[#E5C17B]' : 'text-slate-400'
                        }`}
                      />
                      <span className="text-xs font-bold text-white">
                        Contractor (Thekedar)
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      For Site Execution & Work Order
                    </span>
                  </button>
                </div>
              </div>

              {/* Party Name */}
              <div>
                <label
                  htmlFor="client-name-input"
                  className="block text-xs font-semibold text-slate-300"
                >
                  {isContractor
                    ? 'Contractor / Vendor Name & Work Trade *'
                    : 'Client Name / Property Owner *'}
                </label>
                <input
                  id="client-name-input"
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder={
                    isContractor
                      ? 'e.g., Ramesh Kumar — Civil & Carpentry Work'
                      : 'e.g., Rajesh Sharma — Villa Interior'
                  }
                  autoFocus
                  required
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0B0F17] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20 focus:outline-none transition-all"
                />
              </div>

              {/* Contract Value / Project Amount */}
              <div>
                <label
                  htmlFor="contract-value-input"
                  className="block text-xs font-semibold text-slate-300"
                >
                  {isContractor
                    ? 'Agreed Contractor / Work Order Value (₹) *'
                    : 'Total Agreed Project / Contract Value (₹) *'}
                </label>
                <div className="relative mt-2 flex items-center">
                  <div className="pointer-events-none absolute left-3.5 flex h-7 w-7 items-center justify-center rounded-lg bg-[#C5A059]/15 text-[#E5C17B]">
                    <IndianRupee className="h-3.5 w-3.5" />
                  </div>
                  <input
                    id="contract-value-input"
                    type="text"
                    value={contractValue}
                    onChange={(e) => setContractValue(e.target.value)}
                    placeholder="e.g., 450000 or 4,50,000 or 1250 / sq.ft"
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#0B0F17] py-3 pl-12 pr-4 text-sm font-semibold text-white placeholder:font-normal placeholder:text-slate-500 focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20 focus:outline-none transition-all"
                  />
                </div>
                {contractValue.trim() && (
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    Displays on contract & PDF as:{' '}
                    <span className="font-semibold text-[#E5C17B]">
                      {formatContractValue(contractValue)}
                    </span>
                  </p>
                )}
              </div>

              {/* Effective Date */}
              <div>
                <label
                  htmlFor="agreement-date-input"
                  className="block text-xs font-semibold text-slate-300"
                >
                  Effective Agreement Date *
                </label>
                <input
                  id="agreement-date-input"
                  type="date"
                  value={agreementDate}
                  onChange={(e) => setAgreementDate(e.target.value)}
                  required
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0B0F17] px-4 py-3 text-sm text-white focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20 focus:outline-none transition-all"
                />
              </div>

              {/* Live Concise Contract Preview */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#141C2B] p-5">
                <div className="flex items-center justify-between border-b border-white/[0.07] pb-2.5">
                  <span className="text-[11px] font-semibold text-[#E5C17B]">
                    {isContractor
                      ? 'Contractor Work Order Preview'
                      : 'Client Agreement Preview'}
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {activeTemplate.clauses.length} Concise Clauses
                  </span>
                </div>
                <p className="mt-3 font-display text-base font-bold text-white">
                  {activeTemplate.title}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  “{previewPreamble}”
                </p>
              </div>

              {error && (
                <div className="animate-scale-reveal rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
                  {error}
                </div>
              )}
            </form>
          ) : (
            <div className="animate-scale-reveal space-y-5">
              <div className="rounded-2xl border border-[#C5A059]/45 bg-[#141C2B] p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#E5C17B]">
                    <Sparkles className="h-4 w-4 text-[#C5A059]" />
                    <span>
                      {createdRecord.agreementType === 'contractor'
                        ? 'Contractor Work Order Ready'
                        : 'Client Agreement Ready'}
                    </span>
                  </div>
                  <span className="rounded-full border border-[#C5A059]/35 bg-[#C5A059]/15 px-2.5 py-0.5 text-xs font-bold text-[#E5C17B]">
                    {createdRecord.contractValue}
                  </span>
                </div>

                <h3 className="mt-2.5 font-display text-2xl font-bold text-white">
                  {createdRecord.clientName}
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Effective {formatAgreementDate(createdRecord.agreementDate)} •
                  Ref{' '}
                  <span className="font-mono font-semibold text-slate-200">
                    {createdRecord.referenceNumber}
                  </span>
                </p>

                <div className="mt-5">
                  <label className="block text-[11px] font-semibold text-slate-400">
                    Shareable Signing Link (Zero OTP)
                  </label>
                  <div className="mt-2 flex items-stretch overflow-hidden rounded-xl border border-white/10 bg-[#0B0F17]">
                    <input
                      type="text"
                      readOnly
                      value={generatedLink}
                      className="w-full bg-transparent px-3.5 py-2.5 font-mono text-xs text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onCopyLink(generatedLink, createdRecord.clientName);
                        setCopiedJustNow(true);
                        setTimeout(() => setCopiedJustNow(false), 2000);
                      }}
                      className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#C5A059] to-[#B38E46] px-4 text-xs font-bold text-[#0A0E17] hover:brightness-105 transition-all shrink-0 cursor-pointer"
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
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href={generatedLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-[#C5A059]"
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
        <div className="border-t border-white/[0.08] bg-[#141C2B] px-6 py-4">
          {!createdRecord ? (
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={resetAndClose}
                className="rounded-xl border border-white/10 bg-transparent px-4 py-2.5 text-xs font-semibold text-slate-300 hover:border-slate-400 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="create-agreement-form"
                disabled={submitting}
                className="btn-shimmer rounded-xl bg-gradient-to-r from-[#C5A059] to-[#B38E46] px-5 py-2.5 text-xs font-bold tracking-wide text-[#0A0E17] shadow-sm hover:brightness-105 disabled:opacity-60 transition-all cursor-pointer"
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
                  setContractValue('');
                  setAgreementDate(getTodayISODate());
                  setCreatedRecord(null);
                }}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-[#C5A059] transition-colors cursor-pointer"
              >
                Create Another
              </button>
              <button
                type="button"
                onClick={resetAndClose}
                className="rounded-xl bg-gradient-to-r from-[#C5A059] to-[#B38E46] px-6 py-2.5 text-xs font-bold text-[#0A0E17] hover:brightness-105 transition-all cursor-pointer"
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
