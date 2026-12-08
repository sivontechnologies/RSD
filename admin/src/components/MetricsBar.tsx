import { useEffect, useState } from 'react';
import { Clock, Compass, ShieldCheck } from 'lucide-react';
import type { AgreementMetrics } from '@rawat-studio/shared';
import type { StatusFilter } from './AgreementsTable';

interface MetricsBarProps {
  metrics: AgreementMetrics;
  activeFilter: StatusFilter;
  onSelectFilter: (filter: StatusFilter) => void;
}

function useAnimatedCounter(target: number): number {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    let frameId = 0;
    const duration = 420;
    const startVal = display;
    const diff = target - startVal;
    if (diff === 0) return;

    const startTime = performance.now();
    function tick(now: number) {
      const elapsed = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setDisplay(Math.round(startVal + diff * eased));
      if (elapsed < 1) {
        frameId = requestAnimationFrame(tick);
      }
    }
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  return display;
}

export function MetricsBar({
  metrics,
  activeFilter,
  onSelectFilter,
}: MetricsBarProps) {
  const totalAnim = useAnimatedCounter(metrics.total);
  const pendingAnim = useAnimatedCounter(metrics.pending);
  const signedAnim = useAnimatedCounter(metrics.signed);

  const cards: Array<{
    filter: StatusFilter;
    label: string;
    value: number;
    sublabel: string;
    icon: typeof Compass;
    iconBg: string;
    activeRing: string;
    stagger: string;
  }> = [
    {
      filter: 'all',
      label: 'Total Agreements',
      value: totalAnim,
      sublabel: 'All issued client design contracts',
      icon: Compass,
      iconBg: 'bg-[#C5A059]/15 text-[#9A7836] dark:text-[#E5C17B] border border-[#C5A059]/30',
      activeRing: 'ring-2 ring-[#C5A059] border-[#C5A059]',
      stagger: 'stagger-1',
    },
    {
      filter: 'pending',
      label: 'Pending Signature',
      value: pendingAnim,
      sublabel: 'Awaiting client digital execution',
      icon: Clock,
      iconBg: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25',
      activeRing: 'ring-2 ring-amber-500/70 border-amber-500/70',
      stagger: 'stagger-2',
    },
    {
      filter: 'signed',
      label: 'Signed & Locked',
      value: signedAnim,
      sublabel: 'Verified with print-ready PDF',
      icon: ShieldCheck,
      iconBg: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25',
      activeRing: 'ring-2 ring-emerald-500/70 border-emerald-500/70',
      stagger: 'stagger-3',
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeFilter === card.filter;

        return (
          <button
            key={card.filter}
            type="button"
            onClick={() => onSelectFilter(card.filter)}
            className={`studio-card animate-fade-up ${card.stagger} group relative flex flex-col justify-between rounded-2xl border bg-white/65 dark:bg-[#111724]/68 p-5 sm:p-6 text-left backdrop-blur-md shadow-sm cursor-pointer ${
              isActive
                ? card.activeRing
                : 'border-black/[0.08] dark:border-white/[0.09] hover:border-[#C5A059]/60'
            }`}
          >
            <div className="flex w-full items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <p className="mt-2 font-display text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {card.value}
                </p>
              </div>

              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${card.iconBg}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-black/[0.05] dark:border-white/[0.06] pt-3">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {card.sublabel}
              </span>
              <span
                className={`text-[11px] font-semibold transition-colors ${
                  isActive
                    ? 'text-[#B89249] dark:text-[#E5C17B]'
                    : 'text-transparent group-hover:text-slate-400'
                }`}
              >
                {isActive ? 'Selected' : 'View →'}
              </span>
            </div>
          </button>
        );
      })}
    </section>
  );
}
