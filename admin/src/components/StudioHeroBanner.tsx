import { ArrowUpRight, Layers, PenTool, Sparkles } from 'lucide-react';
import { RAWAT_STUDIO_BRAND, type AgreementMetrics } from '@rawat-studio/shared';
import { ArchitecturalBlueprintArt } from './ArchitecturalBlueprintArt';

interface StudioHeroBannerProps {
  metrics: AgreementMetrics;
  onNewAgreement: () => void;
}

export function StudioHeroBanner({
  metrics,
  onNewAgreement,
}: StudioHeroBannerProps) {
  const completionRate =
    metrics.total > 0 ? Math.round((metrics.signed / metrics.total) * 100) : 0;

  return (
    <section className="animate-fade-up relative overflow-hidden rounded-2xl border border-black/[0.1] dark:border-white/[0.11] bg-white/65 dark:bg-[#111724]/68 backdrop-blur-md shadow-[0_20px_50px_-20px_rgba(0,0,0,0.14)] dark:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)]">
      {/* Subtle Ambient Accent Glow */}
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-25 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(197,160,89,0.7) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 grid grid-cols-1 items-center gap-8 px-6 py-7 sm:px-8 sm:py-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C5A059]/35 bg-[#C5A059]/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#9A7836] dark:text-[#E5C17B]">
            <Sparkles className="h-3.5 w-3.5 text-[#C5A059]" />
            <span>{RAWAT_STUDIO_BRAND.name} • Digital Contract Suite</span>
          </div>

          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl">
            Interior & Architectural{' '}
            <span className="bg-gradient-to-r from-[#B89249] via-[#D6B36A] to-[#9A7836] bg-clip-text text-transparent">
              Client Agreements
            </span>
          </h1>

          <p className="max-w-xl text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
            Create instant client signing links for residential & commercial
            interiors, spatial layouts, and 3D elevation engagements—complete
            with locked SHA-256 PDF archiving.
          </p>

          <div className="pt-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <button
              type="button"
              onClick={onNewAgreement}
              className="btn-shimmer group inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-gradient-to-r dark:from-[#C5A059] dark:to-[#B38E46] px-5 py-3 font-display text-xs font-bold tracking-wide text-white dark:text-[#0A0E17] shadow-md transition-all hover:opacity-95 active:scale-[0.99] cursor-pointer shrink-0"
            >
              <PenTool className="h-3.5 w-3.5 text-[#C5A059] dark:text-[#0A0E17]" />
              <span>Create Client Agreement</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>

            <div className="flex-1 max-w-xs">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400">
                  <Layers className="h-3.5 w-3.5 text-[#C5A059]" />
                  Execution Rate
                </span>
                <span className="font-display font-bold text-slate-900 dark:text-[#E5C17B]">
                  {completionRate}%
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#B89655] to-[#E5C17B] transition-all duration-700 ease-out"
                  style={{ width: `${completionRate}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Architectural Spatial Plan Preview */}
        <div className="hidden lg:block lg:col-span-5">
          <div className="rounded-xl border border-black/[0.08] dark:border-[#C5A059]/25 bg-[#0F141E] p-3.5 shadow-inner">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] tracking-wider text-[#C5A059]/85">
              <span>STUDIO CAD PREVIEW</span>
              <span>INTERIOR & SPATIAL PLAN</span>
            </div>
            <ArchitecturalBlueprintArt className="h-36 w-full" />
          </div>
        </div>
      </div>
    </section>
  );
}
