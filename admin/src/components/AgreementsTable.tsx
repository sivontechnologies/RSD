import { useState } from 'react';
import {
  Check,
  Compass,
  Copy,
  Download,
  ExternalLink,
  Eye,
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
} from '@rawat-studio/shared';
import { buildClientShareLink, getAdminPdfUrl } from '../services/adminApi';
import { StatusBadge } from './StatusBadge';
import { StudioSectionLoader } from './StudioLoader';

export type StatusFilter = 'all' | 'pending' | 'signed';

interface AgreementsTableProps {
  agreements: AgreementRecord[];
  loading: boolean;
  search: string;
  statusFilter: StatusFilter;
  onSearchChange: (val: string) => void;
  onStatusFilterChange: (filter: StatusFilter) => void;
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

function buildWhatsAppShareUrl(clientName: string, shareUrl: string): string {
  const message = `Hello ${clientName},\n\nGreetings from *${RAWAT_STUDIO_BRAND.name}*.\nPlease review and digitally sign your interior & architectural design agreement using the secure link below:\n${shareUrl}\n\nThank you,\n${RAWAT_STUDIO_BRAND.name}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function AgreementsTable({
  agreements,
  loading,
  search,
  statusFilter,
  onSearchChange,
  onStatusFilterChange,
  onCopyLink,
  onPreviewPdf,
  onDeletePending,
  onCreateFirst,
}: AgreementsTableProps) {
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filterOptions: Array<{ value: StatusFilter; label: string }> = [
    { value: 'all', label: 'All Projects' },
    { value: 'pending', label: 'Pending' },
    { value: 'signed', label: 'Signed' },
  ];

  function triggerCopy(id: string, url: string, clientName: string) {
    onCopyLink(url, clientName);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1800);
  }

  return (
    <section className="animate-fade-up stagger-3 overflow-hidden rounded-2xl border border-black/[0.1] dark:border-white/[0.1] bg-white/65 dark:bg-[#111724]/68 backdrop-blur-md shadow-sm">
      {/* Control Toolbar */}
      <div className="flex flex-col gap-3.5 border-b border-black/[0.06] dark:border-white/[0.07] bg-black/[0.015] dark:bg-white/[0.02] px-5 py-4 lg:flex-row lg:items-center lg:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          {/* Status Filter Pills */}
          <div className="inline-flex items-center rounded-xl border border-black/[0.07] dark:border-white/[0.08] bg-slate-100/80 dark:bg-[#0B0F17]/75 p-1">
            {filterOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onStatusFilterChange(opt.value)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  statusFilter === opt.value
                    ? 'bg-white dark:bg-[#1E283A] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Layout Switcher */}
          <div className="inline-flex items-center rounded-xl border border-black/[0.07] dark:border-white/[0.08] bg-slate-100/80 dark:bg-[#0B0F17]/75 p-1">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-white dark:bg-[#1E283A] text-slate-900 dark:text-white font-semibold shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5 text-[#C5A059]" />
              <span className="hidden sm:inline">Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-[#1E283A] text-slate-900 dark:text-white font-semibold shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <List className="h-3.5 w-3.5 text-[#C5A059]" />
              <span className="hidden sm:inline">Table</span>
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C5A059]" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search client or reference..."
            className="w-full rounded-xl border border-black/[0.08] dark:border-white/10 bg-white/90 dark:bg-[#0B0F17]/75 py-2.5 pl-10 pr-4 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20 focus:outline-none transition-all"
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
          <p className="font-display text-xl font-bold text-slate-900 dark:text-white">
            No Client Agreements Found
          </p>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {search || statusFilter !== 'all'
              ? 'No client records match your current search or filter.'
              : `Create your first ${RAWAT_STUDIO_BRAND.name} agreement to generate an instant client signing link.`}
          </p>
          {!search && statusFilter === 'all' && (
            <button
              type="button"
              onClick={onCreateFirst}
              className="btn-shimmer mt-6 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#B38E46] px-5 py-2.5 font-display text-xs font-bold tracking-wide text-[#0A0E17] shadow-sm hover:brightness-105 transition-all cursor-pointer"
            >
              Create First Agreement
            </button>
          )}
        </div>
      ) : viewMode === 'cards' ? (
        /* STUDIO CARDS VIEW */
        <div className="grid grid-cols-1 gap-4 p-5 sm:p-6 md:grid-cols-2">
          {agreements.map((item, idx) => {
            const shareUrl = buildClientShareLink(item.token, item.signUrl);
            const isCopied = copiedId === item.id;
            const waUrl = buildWhatsAppShareUrl(item.clientName, shareUrl);

            return (
              <div
                key={item.id}
                style={{ animationDelay: `${Math.min(idx * 50, 280)}ms` }}
                className="studio-card animate-scale-reveal group flex flex-col justify-between rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white/90 dark:bg-[#0D121C]/85 p-5 hover:border-[#C5A059]/60 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 border-b border-black/[0.06] dark:border-white/[0.07] pb-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#C5A059]/25 to-[#C5A059]/10 border border-[#C5A059]/30 font-display text-xs font-bold text-[#9A7836] dark:text-[#E5C17B]">
                        {getInitials(item.clientName)}
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white group-hover:text-[#B89249] dark:group-hover:text-[#E5C17B] transition-colors">
                          {item.clientName}
                        </h3>
                        <p className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                          {item.referenceNumber}
                        </p>
                      </div>
                    </div>

                    <StatusBadge status={item.status} />
                  </div>

                  <div className="mt-3.5 grid grid-cols-2 gap-3 border-b border-dashed border-black/[0.06] dark:border-white/[0.07] pb-3.5 text-xs">
                    <div>
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Agreement Date
                      </span>
                      <span className="mt-0.5 block font-medium text-slate-800 dark:text-slate-200">
                        {formatAgreementDate(item.agreementDate)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Signed Audit
                      </span>
                      <span className="mt-0.5 block truncate text-slate-600 dark:text-slate-300">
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
                          : 'border-black/[0.09] dark:border-white/10 bg-slate-50 dark:bg-white/[0.05] text-slate-800 dark:text-slate-200 hover:border-[#C5A059]'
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
                      title="Send Signing Link on WhatsApp"
                      className="inline-flex items-center gap-1 rounded-lg border border-black/[0.09] dark:border-white/10 bg-slate-50 dark:bg-white/[0.05] px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 transition-all hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400"
                    >
                      <Send className="h-3 w-3 text-emerald-500" />
                      <span>WhatsApp</span>
                    </a>

                    <a
                      href={shareUrl}
                      target="_blank"
                      rel="noreferrer"
                      title="Open Signing Page"
                      className="inline-flex items-center justify-center rounded-lg border border-black/[0.09] dark:border-white/10 bg-slate-50 dark:bg-white/[0.05] p-1.5 text-slate-500 dark:text-slate-400 transition-colors hover:border-[#C5A059] hover:text-slate-900 dark:hover:text-white"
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
                          className="inline-flex items-center gap-1 rounded-lg border border-black/[0.09] dark:border-white/10 bg-slate-50 dark:bg-white/[0.05] px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-[#C5A059] transition-all cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#C5A059]" />
                          <span>View PDF</span>
                        </button>
                        <a
                          href={getAdminPdfUrl(item.id, true)}
                          className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#C5A059] to-[#B38E46] px-3 py-1.5 font-display text-xs font-bold text-[#0A0E17] hover:brightness-105 transition-all"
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
                        className="inline-flex items-center justify-center rounded-lg border border-black/[0.09] dark:border-white/10 bg-slate-50 dark:bg-white/[0.05] p-1.5 text-slate-400 transition-colors hover:border-red-400/50 hover:bg-red-500/10 hover:text-red-500 cursor-pointer"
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
      ) : (
        /* TABLE VIEW */
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-black/[0.06] dark:border-white/[0.07] bg-black/[0.02] dark:bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="px-6 py-3.5">Client & Reference</th>
                <th className="px-4 py-3.5">Agreement Date</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Signed Timestamp</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.06] text-sm">
              {agreements.map((item, idx) => {
                const shareUrl = buildClientShareLink(item.token, item.signUrl);
                const isCopied = copiedId === item.id;
                const waUrl = buildWhatsAppShareUrl(item.clientName, shareUrl);

                return (
                  <tr
                    key={item.id}
                    style={{ animationDelay: `${Math.min(idx * 35, 220)}ms` }}
                    className="animate-fade-up transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#C5A059]/15 border border-[#C5A059]/30 font-display text-xs font-bold text-[#9A7836] dark:text-[#E5C17B]">
                          {getInitials(item.clientName)}
                        </div>
                        <div>
                          <div className="font-display font-semibold text-slate-900 dark:text-white">
                            {item.clientName}
                          </div>
                          <div className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                            {item.referenceNumber}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {formatAgreementDate(item.agreementDate)}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
                      <StatusBadge status={item.status} />
                    </td>

                    <td className="px-4 py-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      <div>{formatTimestamp(item.signedAt)}</div>
                      {item.signerIp && (
                        <div className="mt-0.5 font-mono text-[10px] text-slate-400 dark:text-slate-500">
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
                              : 'border-black/[0.09] dark:border-white/10 bg-white dark:bg-white/[0.05] text-slate-800 dark:text-slate-200 hover:border-[#C5A059]'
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
                          className="inline-flex items-center justify-center rounded-lg border border-black/[0.09] dark:border-white/10 bg-white dark:bg-white/[0.05] p-1.5 text-emerald-500 hover:border-emerald-500/50"
                        >
                          <Send className="h-3.5 w-3.5" />
                        </a>

                        <a
                          href={shareUrl}
                          target="_blank"
                          rel="noreferrer"
                          title="Open Signing Link"
                          className="inline-flex items-center justify-center rounded-lg border border-black/[0.09] dark:border-white/10 bg-white dark:bg-white/[0.05] p-1.5 text-slate-500 dark:text-slate-400 hover:border-[#C5A059]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>

                        {item.status === 'signed' && item.hasPdf ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onPreviewPdf(item)}
                              className="inline-flex items-center gap-1 rounded-lg border border-black/[0.09] dark:border-white/10 bg-white dark:bg-white/[0.05] px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-[#C5A059] cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5 text-[#C5A059]" />
                              <span>View</span>
                            </button>
                            <a
                              href={getAdminPdfUrl(item.id, true)}
                              className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#C5A059] to-[#B38E46] px-2.5 py-1.5 font-display text-xs font-bold text-[#0A0E17]"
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
                            className="inline-flex items-center justify-center rounded-lg border border-black/[0.09] dark:border-white/10 bg-white dark:bg-white/[0.05] p-1.5 text-slate-400 hover:border-red-400/50 hover:text-red-500 cursor-pointer"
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
      )}
    </section>
  );
}
