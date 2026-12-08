import { Compass, LogOut, Plus } from 'lucide-react';
import { RAWAT_STUDIO_BRAND } from '@rawat-studio/shared';

interface AdminHeaderProps {
  onNewAgreement: () => void;
  onLogout: () => void;
}

export function AdminHeader({
  onNewAgreement,
  onLogout,
}: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0D121B]/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
        <div className="flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#C5A059] to-[#9A7836] font-display text-xs font-extrabold tracking-wider text-[#0A0E17] shadow-sm">
            {RAWAT_STUDIO_BRAND.monogram}
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                {RAWAT_STUDIO_BRAND.name}
              </span>
              <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Desk
              </span>
            </div>
            <p className="hidden sm:flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
              <Compass className="h-3 w-3 text-[#C5A059]" />
              <span>Interior Design • Architectural Layouts • 3D Visualization</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onNewAgreement}
            className="btn-shimmer group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#B38E46] px-4 py-2 font-display text-xs font-bold tracking-wide text-[#0A0E17] shadow-sm transition-all hover:brightness-105 active:scale-[0.98] cursor-pointer"
          >
            <Plus className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
            <span>New Agreement</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            title="Sign out"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.05] px-3 py-2 text-xs font-medium text-slate-300 transition-all hover:border-red-400/50 hover:text-red-400 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
