import type { ReactNode } from 'react';
import {
  RAWAT_STUDIO_BRAND,
  type AgreementStatus,
  type RenderedAgreementDocument,
} from '@rawat-studio/shared';

interface ContractSheetProps {
  document: RenderedAgreementDocument;
  status: AgreementStatus;
  executionSlot: ReactNode;
}

export function ContractSheet({
  document,
  status,
  executionSlot,
}: ContractSheetProps) {
  return (
    <article className="mx-auto w-full max-w-3xl border border-[#E2DFD7] bg-[#FAF9F6] shadow-[0_20px_60px_-20px_rgba(17,24,39,0.08)]">
      {/* Subtle Champagne Gold Top Accent Rule */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#B89655] via-[#D4B475] to-[#B89655]" />

      <div className="px-6 py-8 sm:px-12 sm:py-12 md:px-16 md:py-14">
        {/* Document Masthead */}
        <header className="flex flex-col justify-between gap-4 border-b border-[#E5E2DC] pb-7 sm:flex-row sm:items-start">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center border border-[#111827]/20 bg-white text-[10px] font-semibold tracking-[0.18em] text-[#111827]">
                {RAWAT_STUDIO_BRAND.monogram}
              </span>
              <span className="font-editorial text-2xl font-semibold uppercase tracking-[0.14em] text-[#111827]">
                {document.studioName}
              </span>
            </div>
            <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#6B7280]">
              {document.studioTagline}
            </p>
          </div>

          <div className="flex flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
            {status === 'signed' ? (
              <span className="inline-flex items-center gap-1.5 border border-emerald-800/25 bg-emerald-950/[0.04] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-900">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-700" />
                Executed & Locked
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 border border-[#B89655]/40 bg-[#B89655]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8A6D34]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B89655]" />
                Awaiting Signature
              </span>
            )}
            <span className="font-mono text-[11px] text-[#6B7280]">
              REF: {document.referenceNumber}
            </span>
          </div>
        </header>

        {/* Contract Title */}
        <div className="mt-8">
          <span className="inline-block border border-[#E5E2DC] bg-white px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A6D34]">
            {document.type === 'contractor'
              ? 'Contractor Execution Work Order'
              : 'Client Design Engagement'}
          </span>
          <h1 className="mt-2.5 font-editorial text-3xl font-semibold leading-tight text-[#111827] sm:text-4xl">
            {document.title}
          </h1>
          <p className="mt-1.5 text-xs uppercase tracking-[0.16em] text-[#6B7280]">
            {document.subtitle}
          </p>
        </div>

        {/* 3-Column Metadata Block: Party Name | Agreed Contract Value | Effective Date */}
        <section className="mt-7 grid grid-cols-1 border border-[#E5E2DC] bg-white sm:grid-cols-12">
          <div className="border-b border-[#E5E2DC] px-5 py-4 sm:col-span-5 sm:border-b-0 sm:border-r">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6B7280]">
              {document.partyRoleLabel}
            </p>
            <p className="mt-1 font-editorial text-xl font-semibold text-[#111827]">
              {document.clientName}
            </p>
          </div>
          <div className="border-b border-[#E5E2DC] bg-[#FCFBF8] px-5 py-4 sm:col-span-4 sm:border-b-0 sm:border-r">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8A6D34]">
              Agreed Contract Value
            </p>
            <p className="mt-1 font-editorial text-xl font-bold text-[#111827]">
              {document.contractValue}
            </p>
          </div>
          <div className="px-5 py-4 sm:col-span-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6B7280]">
              Effective Date
            </p>
            <p className="mt-1 font-editorial text-lg font-semibold text-[#111827]">
              {document.formattedDate}
            </p>
          </div>
        </section>

        {/* Preamble */}
        <section className="mt-8">
          <p className="font-editorial text-[17px] leading-[1.75] text-[#1F2937] sm:text-[18px]">
            {document.preamble}
          </p>
        </section>

        {/* Clauses */}
        <section className="mt-8 space-y-7">
          {document.clauses.map((clause) => (
            <div
              key={clause.number}
              className="border-t border-[#E5E2DC]/80 pt-5"
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B89655]">
                  Clause {clause.number}
                </span>
                <h2 className="font-editorial text-xl font-semibold text-[#111827] sm:text-2xl">
                  {clause.heading}
                </h2>
              </div>
              <div className="mt-2.5 space-y-2.5">
                {clause.paragraphs.map((paragraph, index) => (
                  <p
                    key={index}
                    className="font-editorial text-[16.5px] leading-[1.72] text-[#374151] sm:text-[17.5px]"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </section>

        {/* Acknowledgment */}
        <section className="mt-9 border-t border-[#111827]/15 pt-6">
          <p className="font-editorial text-[17px] italic leading-relaxed text-[#111827]">
            {document.acknowledgment}
          </p>
        </section>

        {/* Execution / Signature Area */}
        <section className="mt-8">{executionSlot}</section>

        {/* Sheet Footer */}
        <footer className="mt-12 flex flex-col items-center justify-between gap-2 border-t border-[#E5E2DC] pt-5 text-[10px] uppercase tracking-[0.16em] text-[#9CA3AF] sm:flex-row">
          <span>{RAWAT_STUDIO_BRAND.footerLine}</span>
          <span>Template v{document.version}</span>
        </footer>
      </div>
    </article>
  );
}
