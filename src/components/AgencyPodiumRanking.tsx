import { Award, Medal, Trophy } from 'lucide-react';
import { AGENCY_CREDITS_RANKING, type AgencyCreditRank } from '../data/expoData';

interface PodiumStyleConfig {
  containerOrder: string;
  heightClass: string;
  surfaceClass: string;
  rankColorClass: string;
  nameSizeClass: string;
  valueSizeClass: string;
  Icon: typeof Trophy;
}

const PODIUM_STYLES: Record<1 | 2 | 3, PodiumStyleConfig> = {
  1: {
    containerOrder: 'order-1 md:order-2',
    heightClass: 'min-h-[220px] sm:min-h-[250px] md:min-h-[290px]',
    surfaceClass:
      'border-[#F27D26]/65 bg-gradient-to-b from-[#F27D26]/18 via-[#221E30]/80 to-[#0F0A1F]/95 shadow-[0_24px_60px_-18px_rgba(242,125,38,0.28)]',
    rankColorClass: 'text-[#F27D26]',
    nameSizeClass: 'text-3xl sm:text-4xl',
    valueSizeClass: 'text-3xl sm:text-[40px]',
    Icon: Trophy,
  },
  2: {
    containerOrder: 'order-2 md:order-1',
    heightClass: 'min-h-[190px] sm:min-h-[210px] md:min-h-[236px]',
    surfaceClass:
      'border-[#7C3AED]/50 bg-gradient-to-b from-[#7C3AED]/16 via-[#221E30]/70 to-[#0F0A1F]/95',
    rankColorClass: 'text-[#C4B5FD]',
    nameSizeClass: 'text-2xl sm:text-3xl',
    valueSizeClass: 'text-2xl sm:text-[32px]',
    Icon: Medal,
  },
  3: {
    containerOrder: 'order-3 md:order-3',
    heightClass: 'min-h-[172px] sm:min-h-[188px] md:min-h-[196px]',
    surfaceClass:
      'border-[#382F52] bg-gradient-to-b from-[#221E30]/75 to-[#0F0A1F]/95',
    rankColorClass: 'text-[#D4CEE3]',
    nameSizeClass: 'text-2xl sm:text-3xl',
    valueSizeClass: 'text-2xl sm:text-[30px]',
    Icon: Award,
  },
};

function isRankVisible(rank: AgencyCreditRank['rank'], revealStep: number): boolean {
  if (rank === 3) return revealStep >= 1;
  if (rank === 2) return revealStep >= 2;
  return revealStep >= 3;
}

function PodiumStep({
  item,
  visible,
}: {
  item: AgencyCreditRank;
  visible: boolean;
}) {
  const rank = item.rank as 1 | 2 | 3;
  const style = PODIUM_STYLES[rank];
  const Icon = style.Icon;

  return (
    <article
      aria-hidden={!visible}
      className={`flex flex-col justify-between rounded-t-[20px] rounded-b-[16px] border p-6 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${style.containerOrder} ${style.heightClass} ${style.surfaceClass} ${
        visible
          ? 'translate-y-0 opacity-100 hover:-translate-y-1'
          : 'pointer-events-none translate-y-6 opacity-0 motion-reduce:translate-y-0'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <span
          className={`font-display text-3xl font-bold leading-none tabular-nums sm:text-4xl ${style.rankColorClass}`}
        >
          {item.rank}º
        </span>
        <Icon
          aria-hidden="true"
          className={`h-7 w-7 stroke-[1.75] ${style.rankColorClass}`}
        />
      </div>

      <div className="mt-6 space-y-2">
        <h3
          className={`font-display font-bold tracking-tight text-white ${style.nameSizeClass}`}
        >
          {item.agency}
        </h3>

        <div className="flex items-baseline gap-2">
          <span
            className={`font-display font-bold leading-none tracking-[-0.03em] tabular-nums text-white ${style.valueSizeClass}`}
          >
            {item.displayCredits}
          </span>
          <span className="font-mono-tech text-xs font-medium uppercase tracking-[0.5px] text-[#9B93B2]">
            créditos
          </span>
        </div>
      </div>
    </article>
  );
}

export interface AgencyPodiumRankingProps {
  revealStep?: number;
}

export function AgencyPodiumRanking({
  revealStep = 3,
}: AgencyPodiumRankingProps) {
  const topThree = AGENCY_CREDITS_RANKING.slice(0, 3);
  const remaining = AGENCY_CREDITS_RANKING.slice(3);
  const remainingVisible = revealStep >= 3;

  return (
    <div className="w-full space-y-5">
      {/* Pódio: 2º · 1º · 3º no desktop, 1º · 2º · 3º no mobile */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end">
        {topThree.map((item) => (
          <PodiumStep
            key={item.agency}
            item={item}
            visible={isRankVisible(item.rank, revealStep)}
          />
        ))}
      </div>

      {/* Demais posições: 4º, 5º e 6º */}
      <div
        aria-hidden={!remainingVisible}
        className={`grid grid-cols-1 gap-3 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none sm:grid-cols-3 ${
          remainingVisible
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-5 opacity-0 motion-reduce:translate-y-0'
        }`}
      >
        {remaining.map((item) => (
          <article
            key={item.agency}
            className="expo-card flex items-center justify-between gap-4 rounded-[14px] px-5 py-4"
          >
            <div className="flex items-baseline gap-3">
              <span className="font-mono-tech text-base font-bold tabular-nums text-[#9B93B2]">
                {item.rank}º
              </span>
              <h3 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                {item.agency}
              </h3>
            </div>

            <div className="flex items-baseline gap-1.5 text-right">
              <span className="font-display text-lg font-bold tabular-nums text-white sm:text-xl">
                {item.displayCredits}
              </span>
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.4px] text-[#9B93B2]">
                créditos
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
