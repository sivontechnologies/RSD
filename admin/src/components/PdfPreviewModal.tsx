import { Download, ShieldCheck, X } from 'lucide-react';
import type { AgreementRecord } from '@rawat-studio/shared';
import { getAdminPdfUrl } from '../services/adminApi';

interface PdfPreviewModalProps {
  agreement: AgreementRecord | null;
  onClose: () => void;
}

export function PdfPreviewModal({ agreement, onClose }: PdfPreviewModalProps) {
  if (!agreement) return null;

  const cacheBust = `&v=${encodeURIComponent(agreement.signedAt || Date.now())}`;
  const previewUrl = `${getAdminPdfUrl(agreement.id, false)}${cacheBust}#view=FitH`;
  const downloadUrl = `${getAdminPdfUrl(agreement.id, true)}${cacheBust}`;

  return (
    <div className="animate-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-6 backdrop-blur-xs">
      <div className="animate-scale-reveal flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#121824] shadow-2xl">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0E131D] px-6 py-4 text-white">
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="font-display text-lg font-bold text-white">
                {agreement.clientName}
              </h3>
              <span className="rounded-md border border-[#C5A059]/35 bg-[#C5A059]/10 px-2 py-0.5 font-mono text-[11px] text-[#E5C17B]">
                {agreement.referenceNumber}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                Executed & Locked PDF
              </span>
              {agreement.signerIp && <span>Client IP: {agreement.signerIp}</span>}
              {agreement.documentHash && (
                <span className="font-mono text-[10px] text-slate-500">
                  SHA-256: {agreement.documentHash.slice(0, 18)}…
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href={downloadUrl}
              className="btn-shimmer inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#B38E46] px-4 py-2 font-display text-xs font-bold text-[#0A0E17] hover:brightness-105 transition-all"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PDF</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-400 hover:border-[#C5A059] hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-[#232730]">
          <iframe
            title={`Signed Agreement PDF - ${agreement.clientName}`}
            src={previewUrl}
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
