import type { AgreementStatus } from '@rawat-studio/shared';

interface StatusBadgeProps {
  status: AgreementStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  if (status === 'signed') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-emerald-700 dark:text-emerald-300">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        Signed
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A059]/40 bg-[#C5A059]/15 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#8A6928] dark:text-[#E5C17B]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#C5A059]" />
      Pending
    </span>
  );
}
