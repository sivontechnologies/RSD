import { RAWAT_STUDIO_BRAND } from '@rawat-studio/shared';

interface StudioSplashLoaderProps {
  fadingOut?: boolean;
  subtitle?: string;
}

/**
 * Full-screen Cinematic Architectural Studio Loader
 * Features concentric rotating golden drafting rings, pulsing architectural
 * diamond crest, smooth progress sweep bar, and Sivon Technologies attribution.
 */
export function StudioSplashLoader({
  fadingOut = false,
  subtitle = 'Initializing Studio Workspace',
}: StudioSplashLoaderProps) {
  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between bg-[#070A11] px-6 py-10 transition-all duration-500 ${
        fadingOut
          ? 'pointer-events-none opacity-0 scale-[1.02]'
          : 'opacity-100 scale-100'
      }`}
    >
      {/* Ambient Center Radial Gold Glow */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(197, 160, 89, 0.22) 0%, transparent 70%)',
        }}
      />

      <div />

      {/* Center Animated Architectural Emblem */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="relative flex h-28 w-28 items-center justify-center">
          {/* Outer Dashed Architectural Compass Ring */}
          <svg
            className="animate-spin h-28 w-28 text-[#C5A059]/45"
            style={{ animationDuration: '9s' }}
            viewBox="0 0 120 120"
            fill="none"
          >
            <circle
              cx="60"
              cy="60"
              r="54"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="6 5"
            />
            <circle
              cx="60"
              cy="6"
              r="2.5"
              fill="#E5C17B"
            />
            <circle
              cx="60"
              cy="114"
              r="2"
              fill="#C5A059"
            />
          </svg>

          {/* Counter-Rotating Geometric Diamond Frame */}
          <div
            className="animate-spin absolute h-18 w-18 border border-[#C5A059]/55"
            style={{
              animationDuration: '6s',
              animationDirection: 'reverse',
            }}
          />

          {/* Inner Sweeping Arc Spinner */}
          <div className="animate-spin absolute h-22 w-22 rounded-full border-2 border-transparent border-t-[#E5C17B] border-r-[#C5A059]/50" />

          {/* Studio Monogram Core */}
          <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#C5A059] to-[#9A7836] font-display text-sm font-bold tracking-wider text-[#070A11] shadow-[0_0_25px_rgba(197,160,89,0.5)]">
            {RAWAT_STUDIO_BRAND.monogram}
          </div>
        </div>

        <h2 className="mt-6 font-display text-2xl font-bold tracking-wide text-white sm:text-3xl">
          {RAWAT_STUDIO_BRAND.name}
        </h2>

        <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.24em] text-[#E5C17B]/85">
          {subtitle}
        </p>

        {/* Sleek Animated Golden Sweep Progress Bar */}
        <div className="mt-6 h-[2px] w-48 overflow-hidden rounded-full bg-white/10">
          <div className="loader-sweep-bar h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-[#E5C17B] to-transparent" />
        </div>
      </div>

      {/* Subtle Bottom Sivon Technologies Attribution */}
      <div className="relative z-10 flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-1.5 text-[10px] tracking-[0.18em] uppercase text-slate-400">
        <span className="h-1.5 w-1.5 rounded-full bg-[#C5A059]" />
        <span>
          Engineered by{' '}
          <strong className="font-semibold text-[#E5C17B]">
            Sivon Technologies
          </strong>
        </span>
      </div>
    </div>
  );
}

/**
 * Compact Inline Architectural Loader for Table / Section Fetching
 */
export function StudioSectionLoader({
  label = 'Syncing Studio Records...',
}: {
  label?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="relative flex h-14 w-14 items-center justify-center">
        <div
          className="animate-spin absolute h-14 w-14 rounded-full border border-dashed border-[#C5A059]/45"
          style={{ animationDuration: '6s' }}
        />
        <div className="animate-spin absolute h-11 w-11 rounded-full border-2 border-transparent border-t-[#E5C17B] border-r-[#C5A059]/40" />
        <div className="h-3 w-3 rotate-45 bg-[#C5A059] shadow-[0_0_12px_rgba(197,160,89,0.8)]" />
      </div>
      <p className="mt-4 text-xs font-medium uppercase tracking-[0.2em] text-[#E5C17B]/85">
        {label}
      </p>
    </div>
  );
}
