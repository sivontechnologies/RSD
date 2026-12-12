import { useCallback, useEffect, useRef, useState } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { CheckCircle2, Eraser, PenLine } from 'lucide-react';
import { RAWAT_STUDIO_BRAND, type AgreementType } from '@rawat-studio/shared';

interface SignaturePadBoxProps {
  agreementType?: AgreementType;
  clientName: string;
  formattedDate: string;
  studioRepName: string;
  studioRepRole: string;
  submitting: boolean;
  error: string | null;
  onSubmitSignature: (signatureDataUrl: string) => Promise<void>;
}

const CANVAS_HEIGHT = 185;

export function SignaturePadBox({
  agreementType = 'client',
  clientName,
  formattedDate,
  studioRepName,
  studioRepRole,
  submitting,
  error,
  onSubmitSignature,
}: SignaturePadBoxProps) {
  const sigPadRef = useRef<SignatureCanvas | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hasSignature, setHasSignature] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const resizeCanvas = useCallback(() => {
    const container = containerRef.current;
    const pad = sigPadRef.current;
    if (!container || !pad) return;

    // Only resize if currently empty so an in-progress signature is not wiped
    if (!pad.isEmpty()) return;

    const canvas = pad.getCanvas();
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    const width = container.clientWidth;

    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(CANVAS_HEIGHT * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${CANVAS_HEIGHT}px`;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(ratio, ratio);
    }
    pad.clear();
  }, []);

  useEffect(() => {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [resizeCanvas]);

  function handleClear() {
    sigPadRef.current?.clear();
    setHasSignature(false);
    setLocalError(null);
  }

  async function handleAcceptAndSign() {
    setLocalError(null);
    const pad = sigPadRef.current;
    if (!pad || pad.isEmpty()) {
      setLocalError('Please draw your signature above the line before accepting.');
      return;
    }

    const dataUrl = pad.getCanvas().toDataURL('image/png');
    await onSubmitSignature(dataUrl);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        {/* Studio Owner Counterparty Block (Ar. Ankit Rawat) */}
        <div className="flex flex-col justify-between border border-[#E5E2DC] bg-white p-5 md:col-span-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6B7280]">
              For & On Behalf of {RAWAT_STUDIO_BRAND.name}
            </p>
            <div className="mt-5 select-none pl-1">
              <p className="font-autograph -rotate-2 text-4xl leading-none text-[#0F172A]">
                Ankit Rawat
              </p>
              <svg
                viewBox="0 0 150 14"
                fill="none"
                className="mt-0.5 h-3 w-36 text-[#1E293B]"
                aria-hidden="true"
              >
                <path
                  d="M3 10 C45 3, 98 11, 145 4"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          <div className="mt-6 border-t border-[#111827]/70 pt-2.5">
            <p className="text-xs font-semibold text-[#111827]">
              {studioRepName}
            </p>
            <p className="text-[11px] text-[#6B7280]">
              {studioRepRole} • {formattedDate}
            </p>
          </div>
        </div>

        {/* Client Interactive Signature Box */}
        <div className="border border-[#111827]/25 bg-white p-5 shadow-[0_4px_20px_-6px_rgba(17,24,39,0.06)] md:col-span-7">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#111827]">
              <PenLine className="h-3 w-3 text-[#B89655]" />
              {agreementType === 'contractor'
                ? 'Contractor Digital Signature'
                : 'Client Digital Signature'}
            </span>

            <button
              type="button"
              onClick={handleClear}
              disabled={!hasSignature || submitting}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6B7280] transition-colors hover:text-[#111827] disabled:opacity-35 cursor-pointer"
            >
              <Eraser className="h-3 w-3" />
              <span>Clear Signature</span>
            </button>
          </div>

          {/* Signature Pad Surface */}
          <div
            ref={containerRef}
            className="relative mt-3 w-full overflow-hidden border border-[#E5E2DC] bg-[#FCFBF9]"
            style={{ height: `${CANVAS_HEIGHT}px` }}
          >
            <SignatureCanvas
              ref={sigPadRef}
              penColor="#111827"
              minWidth={1.1}
              maxWidth={2.6}
              velocityFilterWeight={0.7}
              onBegin={() => {
                setHasSignature(true);
                setLocalError(null);
              }}
              canvasProps={{
                className:
                  'touch-none select-none block w-full h-full cursor-crosshair',
              }}
            />

            {/* Clean Baseline Guide */}
            <div className="pointer-events-none absolute inset-x-6 bottom-8 border-b border-dashed border-[#111827]/25" />
            <div className="pointer-events-none absolute inset-x-6 bottom-2.5 flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-[#9CA3AF]">
              <span>Sign above the line</span>
              <span className="truncate max-w-[55%]">{clientName}</span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B7280]">
            <span>Signed by: <strong className="font-medium text-[#111827]">{clientName}</strong></span>
            <span>Date: {formattedDate}</span>
          </div>
        </div>
      </div>

      {(localError || error) && (
        <div className="border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          {localError || error}
        </div>
      )}

      {/* Submit Bar */}
      <div className="flex flex-col items-stretch justify-between gap-4 border border-[#E5E2DC] bg-white p-5 sm:flex-row sm:items-center">
        <p className="text-xs leading-relaxed text-[#6B7280] sm:max-w-md">
          By clicking <strong className="font-medium text-[#111827]">Sign & Accept Agreement</strong>, you execute this contract electronically and permanently lock this agreement record.
        </p>

        <button
          type="button"
          onClick={handleAcceptAndSign}
          disabled={submitting || !hasSignature}
          className="inline-flex items-center justify-center gap-2.5 bg-[#111827] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF9F6] transition-all hover:bg-[#1F2937] disabled:opacity-45 shrink-0 cursor-pointer"
        >
          <CheckCircle2 className="h-4 w-4 text-[#C5A059]" />
          <span>
            {submitting
              ? 'Executing & Generating PDF...'
              : 'Sign & Accept Agreement'}
          </span>
        </button>
      </div>
    </div>
  );
}
