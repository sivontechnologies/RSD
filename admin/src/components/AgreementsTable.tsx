import { useState } from 'react';
import {
  Briefcase,
  Check,
  Compass,
  Copy,
  Download,
  ExternalLink,
  Eye,
  HardHat,
  LayoutGrid,
  List,
  Search,
  Send,
  Trash2,
} from 'lucide-react';
import {
  RAWAT_STUDIO_BRAND,
  formatAgreementDate,
  type AgreementRecord,
  type AgreementType,
} from '@rawat-studio/shared';
import { buildClientShareLink, getAdminPdfUrl } from '../services/adminApi';
import { StatusBadge } from './StatusBadge';
import { StudioSectionLoader } from './StudioLoader';

export type StatusFilter = 'all' | 'pending' | 'signed';
export type TypeFilter = 'all' | 'client' | 'contractor';

interface AgreementsTableProps {
  agreements: AgreementRecord[];
  loading: boolean;
  search: string;
  statusFilter: StatusFilter;
  typeFilter: TypeFilter;
  onSearchChange: (val: string) => void;
  onStatusFilterChange: (filter: StatusFilter) => void;
  onTypeFilterChange: (filter: TypeFilter) => void;
  onCopyLink: (url: string, clientName: string) => void;
  onPreviewPdf: (agreement: AgreementRecord) => void;
  onDeletePending: (agreement: AgreementRecord) => void;
  onCreateFirst: () => void;
}

function formatTimestamp(iso: string | null): string {
  if (!iso) return 'Awaiting signature';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function buildWhatsAppShareUrl(item: AgreementRecord, shareUrl: string): string {
  const docLabel =
    item.agreementType === 'contractor'
      ? `Contractor Work Order & Execution Agreement (Value: *${item.contractValue}*)`
      : `Design & Consultancy Agreement (Value: *${item.contractValue}*)`;
  const message = `Hello ${item.clientName},\n\nGreetings from *${RAWAT_STUDIO_BRAND.name}*.\nPlease review and digitally sign your ${docLabel} using the secure link below:\n${shareUrl}\n\nThank you,\n${RAWAT_STUDIO_BRAND.name}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

function TypeBadge({ type }: { type: AgreementType }) {
  if (type === 'contractor') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-sky-400/30 bg-sky-400/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-sky-300">
        <HardHat className="h-3 w-3" />
        Contractor
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-[#C5A059]/30 bg-[#C5A059]/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#E5C17B]">
      <Briefcase className="h-3 w-3" />
      Client
    </span>
  );
}

export function AgreementsTable({
  agreements,
  loading,
  search,
  statusFilter,
  typeFilter,
  onSearchChange,
  onStatusFilterChange,
  onTypeFilterChange,
  onCopyLink,
  onPreviewPdf,
  onDeletePending,
  onCreateFirst,
}: AgreementsTableProps) {
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const statusOptions: Array<{ value: StatusFilter; label: string }> = [
    { value: 'all', label: 'All' },
    { value: 'pending', label: 'Pending' },
    { value: 'signed', label: 'Signed' },
  ];

  const typeOptions: Array<{ value: TypeFilter; label: string }> = [
    { value: 'all', label: 'All Parties' },
    { value: 'client', label: 'Clients' },
    { value: 'contractor', label: 'Contractors' },
  ];

  function triggerCopy(id: string, url: string, clientName: string) {
    onCopyLink(url, clientName);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1800);
  }

  return (
    <section className="animate-fade-up stagger-3 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#111724]/68 backdrop-blur-md shadow-sm">
      {/* Control Toolbar */}
      <div className="flex flex-col gap-3.5 border-b border-white/[0.07] bg-white/[0.02] px-5 py-4 xl:flex-row xl:items-center xl:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Status Filter Pills */}
          <div className="inline-flex items-center rounded-xl border border-white/[0.08] bg-[#0B0F17]/75 p-1">
            {statusOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onStatusFilterChange(opt.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  statusFilter === opt.value
                    ? 'bg-[#1E283A] text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Agreement Type Filter Pills (Clients vs Contractors) */}
          <div className="inline-flex items-center rounded-xl border border-white/[0.08] bg-[#0B0F17]/75 p-1">
            {typeOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onTypeFilterChange(opt.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  typeFilter === opt.value
                    ? 'bg-[#C5A059]/20 text-[#E5C17B] shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Layout Switcher */}
          <div className="inline-flex items-center rounded-xl border border-white/[0.08] bg-[#0B0F17]/75 p-1">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-[#1E283A] text-white font-semibold shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <List className="h-3.5 w-3.5 text-[#C5A059]" />
              <span className="hidden sm:inline">Table</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-[#1E283A] text-white font-semibold shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5 text-[#C5A059]" />
              <span className="hidden sm:inline">Cards</span>
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative w-full xl:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C5A059]" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search party, value, or ref..."
            className="w-full rounded-xl border border-white/10 bg-[#0B0F17]/75 py-2.5 pl-10 pr-4 text-xs text-white placeholder:text-slate-400 focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20 focus:outline-none transition-all"
          />
        </div>
      </div>

      {/* Registry Body */}
      {loading ? (
        <StudioSectionLoader label="Syncing Studio Agreements..." />
      ) : agreements.length === 0 ? (
        <div className="animate-scale-reveal flex flex-col items-center justify-center px-6 py-20 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C5A059]/30 bg-[#C5A059]/10 text-[#C5A059]">
            <Compass className="h-6 w-6" />
          </div>
          <p className="font-display text-xl font-bold text-white">
            No Agreements Found
          </p>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
            {search || statusFilter !== 'all' || typeFilter !== 'all'
              ? 'No records match your current search or filter.'
              : `Create your first Client Agreement or Contractor Work Order to generate an instant signing link.`}
          </p>
          {!search && statusFilter === 'all' && typeFilter === 'all' && (
            <button
              type="button"
              onClick={onCreateFirst}
              className="btn-shimmer mt-6 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#B38E46] px-5 py-2.5 text-xs font-bold tracking-wide text-[#0A0E17] shadow-sm hover:brightness-105 transition-all cursor-pointer"
            >
              Create First Agreement
            </button>
          )}
        </div>
      ) : viewMode === 'table' ? (
        /* TABLE VIEW WITH DEDICATED CONTRACT VALUE & TYPE COLUMNS */
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-white/[0.07] bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="px-6 py-3.5">Party & Reference</th>
                <th className="px-4 py-3.5">Type</th>
                <th className="px-4 py-3.5">Contract Value</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Signed Audit</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-sm">
              {agreements.map((item, idx) => {
                const shareUrl = buildClientShareLink(item.token, item.signUrl);
                const isCopied = copiedId === item.id;
                const waUrl = buildWhatsAppShareUrl(item, shareUrl);

                return (
                  <tr
                    key={item.id}
                    style={{ animationDelay: `${Math.min(idx * 35, 220)}ms` }}
                    className="animate-fade-up transition-colors hover:bg-white/[0.03]"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#C5A059]/15 border border-[#C5A059]/30 text-xs font-bold text-[#E5C17B]">
                          {getInitials(item.clientName)}
                        </div>
                        <div>
                          <div className="font-semibold text-white">
                            {item.clientName}
                          </div>
                          <div className="font-mono text-[11px] text-slate-500">
                            {item.referenceNumber}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
                      <TypeBadge type={item.agreementType} />
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center rounded-lg border border-[#C5A059]/25 bg-[#C5A059]/10 px-2.5 py-1 text-xs font-bold text-[#E5C17B]">
                        {item.contractValue}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-xs font-medium text-slate-300 whitespace-nowrap">
                      {formatAgreementDate(item.agreementDate)}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
                      <StatusBadge status={item.status} />
                    </td>

                    <td className="px-4 py-4 text-xs text-slate-400 whitespace-nowrap">
                      <div>{formatTimestamp(item.signedAt)}</div>
                      {item.signerIp && (
                        <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                          IP: {item.signerIp}
                        </div>
                      )}
                    </td>

                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            triggerCopy(item.id, shareUrl, item.clientName)
                          }
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                            isCopied
                              ? 'border-emerald-500/40 bg-emerald-600 text-white'
                              : 'border-white/10 bg-white/[0.05] text-slate-200 hover:border-[#C5A059]'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 text-[#C5A059]" />
                              <span>Copy Link</span>
                            </>
                          )}
                        </button>

                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          title="Send on WhatsApp"
                          className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] p-1.5 text-emerald-400 hover:border-emerald-500/50"
                        >
                          <Send className="h-3.5 w-3.5" />
                        </a>

                        <a
                          href={shareUrl}
                          target="_blank"
                          rel="noreferrer"
                          title="Open Signing Link"
                          className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] p-1.5 text-slate-400 hover:border-[#C5A059]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>

                        {item.status === 'signed' && item.hasPdf ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onPreviewPdf(item)}
                              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-[#C5A059] cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5 text-[#C5A059]" />
                              <span>View</span>
                            </button>
                            <a
                              href={getAdminPdfUrl(item.id, true)}
                              className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#C5A059] to-[#B38E46] px-2.5 py-1.5 text-xs font-bold text-[#0A0E17]"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span>PDF</span>
                            </a>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onDeletePending(item)}
                            title="Revoke Pending Link"
                            className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] p-1.5 text-slate-400 hover:border-red-400/50 hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* STUDIO CARDS VIEW */
        <div className="grid grid-cols-1 gap-4 p-5 sm:p-6 md:grid-cols-2">
          {agreements.map((item, idx) => {
            const shareUrl = buildClientShareLink(item.token, item.signUrl);
            const isCopied = copiedId === item.id;
            const waUrl = buildWhatsAppShareUrl(item, shareUrl);

            return (
              <div
                key={item.id}
                style={{ animationDelay: `${Math.min(idx * 50, 280)}ms` }}
                className="studio-card animate-scale-reveal group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0D121C]/85 p-5 hover:border-[#C5A059]/60 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 border-b border-white/[0.07] pb-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#C5A059]/25 to-[#C5A059]/10 border border-[#C5A059]/30 text-xs font-bold text-[#E5C17B]">
                        {getInitials(item.clientName)}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-base font-bold text-white group-hover:text-[#E5C17B] transition-colors">
                            {item.clientName}
                          </h3>
                          <TypeBadge type={item.agreementType} />
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                          {item.referenceNumber}
                        </p>
                      </div>
                    </div>

                    <StatusBadge status={item.status} />
                  </div>

                  <div className="mt-3.5 grid grid-cols-3 gap-3 border-b border-dashed border-white/[0.07] pb-3.5 text-xs">
                    <div>
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Contract Value
                      </span>
                      <span className="mt-0.5 block font-bold text-[#E5C17B]">
                        {item.contractValue}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Date
                      </span>
                      <span className="mt-0.5 block font-medium text-slate-200">
                        {formatAgreementDate(item.agreementDate)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Signed Audit
                      </span>
                      <span className="mt-0.5 block truncate text-slate-300">
                        {formatTimestamp(item.signedAt)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        triggerCopy(item.id, shareUrl, item.clientName)
                      }
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                        isCopied
                          ? 'border-emerald-500/40 bg-emerald-600 text-white'
                          : 'border-white/10 bg-white/[0.05] text-slate-200 hover:border-[#C5A059]'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#C5A059]" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>

                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-all hover:border-emerald-500/50 hover:text-emerald-400"
                    >
                      <Send className="h-3 w-3 text-emerald-500" />
                      <span>WhatsApp</span>
                    </a>

                    <a
                      href={shareUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] p-1.5 text-slate-400 transition-colors hover:border-[#C5A059] hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {item.status === 'signed' && item.hasPdf ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onPreviewPdf(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-[#C5A059] transition-all cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#C5A059]" />
                          <span>View PDF</span>
                        </button>
                        <a
                          href={getAdminPdfUrl(item.id, true)}
                          className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#C5A059] to-[#B38E46] px-3 py-1.5 text-xs font-bold text-[#0A0E17] hover:brightness-105 transition-all"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>PDF</span>
                        </a>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onDeletePending(item)}
                        title="Revoke Pending Link"
                        className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] p-1.5 text-slate-400 transition-colors hover:border-red-400/50 hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
