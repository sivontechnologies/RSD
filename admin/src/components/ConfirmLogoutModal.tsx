import { useEffect } from 'react';
import { LogOut, X } from 'lucide-react';
import { RAWAT_STUDIO_BRAND } from '@rawat-studio/shared';

interface ConfirmLogoutModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmLogoutModal({
  open,
  onCancel,
  onConfirm,
}: ConfirmLogoutModalProps) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onCancel();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      onClick={onCancel}
      className="animate-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-scale-reveal relative w-full max-w-sm overflow-hidden rounded-2xl border border-white/15 bg-[#111722]/95 p-6 text-slate-100 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.75)] backdrop-blur-2xl"
      >
        {/* Top Golden Highlight Line */}
        <div className="pointer-events-none absolute inset-x-8 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#C5A059] to-transparent" />

        <div className="flex items-start justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#C5A059]/30 bg-[#C5A059]/15 text-[#E5C17B]">
            <LogOut className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 transition-colors hover:border-[#C5A059] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h3 className="mt-4 font-display text-xl font-bold text-white">
          Sign Out of Studio?
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
          Are you sure you want to log out of the{' '}
          <strong className="font-semibold text-slate-200">
            {RAWAT_STUDIO_BRAND.name}
          </strong>{' '}
          admin console? You can sign back in anytime using your Studio PIN.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-white/12 bg-white/[0.05] px-4 py-2.5 text-xs font-semibold text-slate-300 transition-all hover:border-white/25 hover:bg-white/[0.09] hover:text-white cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="btn-shimmer inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#B38E46] px-4 py-2.5 text-xs font-bold text-[#0A0E17] shadow-sm transition-all hover:brightness-105 active:scale-[0.98] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Confirm Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
}
