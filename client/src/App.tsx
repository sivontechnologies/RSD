import { useEffect, useState } from 'react';
import { AlertCircle, Lock } from 'lucide-react';
import {
  RAWAT_STUDIO_BRAND,
  type AgreementPublicView,
} from '@rawat-studio/shared';
import { ContractSheet } from './components/ContractSheet';
import { SignaturePadBox } from './components/SignaturePadBox';
import { SignedConfirmationCard } from './components/SignedConfirmationCard';
import {
  extractTokenFromPathname,
  fetchPublicAgreement,
  submitClientSignature,
} from './services/signingApi';

export function App() {
  const [token] = useState<string | null>(() =>
    extractTokenFromPathname(window.location.pathname)
  );
  const [agreement, setAgreement] = useState<AgreementPublicView | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [justSigned, setJustSigned] = useState(false);

  useEffect(() => {
    if (!token) {
      setLoadError(
        'No agreement token was provided. Please open the exact signing link shared by Rawat Studio.'
      );
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    fetchPublicAgreement(token)
      .then((data) => {
        if (!active) return;
        setAgreement(data);
        document.title = `${RAWAT_STUDIO_BRAND.name} — Agreement for ${data.clientName}`;
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Unable to load agreement document.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  async function handleSign(signatureDataUrl: string) {
    if (!token) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const updated = await submitClientSignature(token, {
        signature_data_url: signatureDataUrl,
      });
      setAgreement(updated);
      setJustSigned(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to execute agreement.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F1EC]">
      {/* Subtle Top Studio Bar */}
      <div className="border-b border-[#E5E2DC] bg-[#FAF9F6]/90 backdrop-blur-xs">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3 sm:px-0">
          <span className="font-editorial text-sm font-semibold uppercase tracking-[0.2em] text-[#111827]">
            {RAWAT_STUDIO_BRAND.name}
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#6B7280]">
            Official Agreement & Work Order Portal
          </span>
        </div>
      </div>

      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-12">
        {loading ? (
          <div className="mx-auto flex max-w-md flex-col items-center justify-center py-28 text-center">
            <div className="relative flex h-20 w-20 items-center justify-center">
              <div
                className="animate-spin absolute h-20 w-20 rounded-full border border-dashed border-[#B89655]/50"
                style={{ animationDuration: '7s' }}
              />
              <div className="animate-spin absolute h-15 w-15 rounded-full border-2 border-transparent border-t-[#111827] border-r-[#B89655]" />
              <div className="flex h-9 w-9 items-center justify-center border border-[#111827]/15 bg-white font-editorial text-xs font-semibold tracking-widest text-[#111827] shadow-2xs">
                {RAWAT_STUDIO_BRAND.monogram}
              </div>
            </div>
            <p className="mt-5 font-editorial text-xl font-semibold text-[#111827]">
              {RAWAT_STUDIO_BRAND.name}
            </p>
            <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.22em] text-[#6B7280]">
              Preparing Official Agreement Sheet...
            </p>
          </div>
        ) : loadError || !agreement ? (
          <div className="mx-auto max-w-md border border-[#E5E2DC] bg-white p-8 text-center shadow-xs">
            <AlertCircle className="mx-auto h-7 w-7 text-[#B89655]" />
            <h1 className="mt-3 font-editorial text-2xl font-semibold text-[#111827]">
              Document Unavailable
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#6B7280]">
              {loadError || 'This signing link could not be found.'}
            </p>
          </div>
        ) : (
          <>
            {agreement.status === 'signed' && (
              <SignedConfirmationCard
                agreement={agreement}
                justSigned={justSigned}
              />
            )}

            <ContractSheet
              document={agreement.renderedDocument}
              status={agreement.status}
              executionSlot={
                agreement.status === 'pending' ? (
                  <SignaturePadBox
                    agreementType={agreement.agreementType}
                    clientName={agreement.renderedDocument.clientName}
                    formattedDate={agreement.renderedDocument.formattedDate}
                    studioRepName={
                      agreement.renderedDocument.studioRepresentative.name
                    }
                    studioRepRole={
                      agreement.renderedDocument.studioRepresentative.role
                    }
                    submitting={submitting}
                    error={submitError}
                    onSubmitSignature={handleSign}
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col justify-between border border-[#E5E2DC] bg-white p-5">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6B7280]">
                          For & On Behalf of {RAWAT_STUDIO_BRAND.name}
                        </p>
                        <div className="mt-4 select-none pl-1">
                          <p className="font-autograph -rotate-2 text-3xl leading-none text-[#0F172A]">
                            Ankit Rawat
                          </p>
                          <svg
                            viewBox="0 0 150 14"
                            fill="none"
                            className="mt-0.5 h-2.5 w-32 text-[#1E293B]"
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
                      <div className="mt-5 border-t border-[#111827]/70 pt-2">
                        <p className="text-xs font-semibold text-[#111827]">
                          {agreement.renderedDocument.studioRepresentative.name}
                        </p>
                        <p className="text-[11px] text-[#6B7280]">
                          {agreement.renderedDocument.studioRepresentative.role}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between border border-[#E5E2DC] bg-white p-5">
                      <div className="flex items-start gap-2 text-xs text-[#4B5563]">
                        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B89655]" />
                        <span>
                          Digitally executed & locked. Download the official PDF
                          copy above to view the embedded digital signature &
                          audit certificate.
                        </span>
                      </div>
                      <div className="mt-5 border-t border-[#111827]/70 pt-2">
                        <p className="text-xs font-semibold text-[#111827]">
                          {agreement.clientName}
                        </p>
                        <p className="text-[11px] text-[#6B7280]">
                          {agreement.renderedDocument.signatureRoleLabel}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              }
            />
          </>
        )}
      </main>

      {/* Subtle Web-Only Platform Attribution (Never included in PDF) */}
      <footer className="border-t border-[#E5E2DC] bg-[#FAF9F6]/80 py-4 text-center text-[10px] uppercase tracking-[0.18em] text-[#9CA3AF]">
        <span>{RAWAT_STUDIO_BRAND.name}</span>
        <span className="mx-2 text-[#D4CEC2]">•</span>
        <span>
          Digital Signing Powered by{' '}
          <strong className="font-semibold text-[#6B7280]">
            Sivon Technologies
          </strong>
        </span>
      </footer>
    </div>
  );
}
