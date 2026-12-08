import {
  Award,
  GraduationCap,
  Medal,
  Ticket,
  Trophy,
  type LucideIcon,
} from 'lucide-react';

export interface WinnersPrizesSlideProps {
  logos: {
    blend: string;
    memise: string;
    beehive: string;
    retina: string;
  };
  gutLogoSrc: string;
}

interface PrizeItem {
  label: string;
  kind: 'voucher' | 'visit';
}

interface WinnerPrizeEntry {
  id: 'blend' | 'memise' | 'beehive' | 'retina';
  category: string;
  agency: string;
  logoBgClass: string;
  accent: 'orange' | 'purple' | 'neutral';
  featured?: boolean;
  Icon: LucideIcon;
  prizes: readonly PrizeItem[];
}

const WINNERS_PRIZES: readonly WinnerPrizeEntry[] = [
  {
    id: 'blend',
    category: '1º Lugar',
    agency: 'Blend',
    logoBgClass: 'bg-white',
    accent: 'orange',
    featured: true,
    Icon: Trophy,
    prizes: [
      { label: 'Vale de R$ 50', kind: 'voucher' },
      { label: 'Visita à GUT by Globant', kind: 'visit' },
    ],
  },
  {
    id: 'memise',
    category: '2º Lugar',
    agency: 'Memise',
    logoBgClass: 'bg-white',
    accent: 'purple',
    Icon: Medal,
    prizes: [
      { label: 'Vale de R$ 30', kind: 'voucher' },
      { label: 'Visita à GUT by Globant', kind: 'visit' },
    ],
  },
  {
    id: 'beehive',
    category: '3º Lugar',
    agency: 'Beehive',
    logoBgClass: 'bg-[#EC6236]',
    accent: 'neutral',
    Icon: Award,
    prizes: [{ label: 'Vale de R$ 30', kind: 'voucher' }],
  },
  {
    id: 'retina',
    category: 'Escolha Acadêmica',
    agency: 'Retina',
    logoBgClass: 'bg-white',
    accent: 'orange',
    Icon: GraduationCap,
    prizes: [{ label: 'Visita à GUT by Globant', kind: 'visit' }],
  },
];

export function WinnersPrizesSlide({
  logos,
  gutLogoSrc,
}: WinnersPrizesSlideProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {WINNERS_PRIZES.map((winner) => {
        const CategoryIcon = winner.Icon;
        const isOrange = winner.accent === 'orange';
        const isPurple = winner.accent === 'purple';

        const cardClass = winner.featured
          ? 'border-[#F27D26]/55 bg-gradient-to-b from-[#F27D26]/14 via-[#221E30]/75 to-[#0F0A1F]/95 shadow-[0_24px_60px_-18px_rgba(242,125,38,0.22)]'
          : `expo-card ${isPurple ? 'expo-card-purple' : ''}`;

        const labelColorClass = isOrange
          ? 'text-[#F27D26]'
          : isPurple
            ? 'text-[#C4B5FD]'
            : 'text-[#D4CEE3]';

        return (
          <article
            key={winner.id}
            className={`flex flex-col rounded-[18px] border p-5 ${cardClass}`}
          >
            <div className="flex items-center gap-2">
              <CategoryIcon
                aria-hidden="true"
                className={`h-4 w-4 shrink-0 stroke-[1.85] ${labelColorClass}`}
              />
              <span
                className={`font-mono-tech text-[11px] font-bold uppercase tracking-[0.6px] whitespace-nowrap ${labelColorClass}`}
              >
                {winner.category}
              </span>
            </div>

            <div
              className={`mt-4 flex h-16 items-center justify-center rounded-xl px-4 py-2.5 ${winner.logoBgClass}`}
            >
              <img
                src={logos[winner.id]}
                alt={`Logo da Agência ${winner.agency}`}
                draggable={false}
                className="max-h-9 w-auto select-none object-contain"
              />
            </div>

            <h3 className="font-display mt-4 text-2xl font-bold tracking-tight text-white">
              {winner.agency}
            </h3>

            <div className="mt-auto pt-5">
              <div className="border-t border-[#251F35] pt-4">
                <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.6px] text-[#9B93B2]">
                  Premiação
                </p>
                <ul className="mt-2.5 flex flex-col gap-2">
                  {winner.prizes.map((prize) => (
                    <li
                      key={prize.label}
                      className="flex items-start gap-2 text-sm font-medium leading-snug text-white"
                    >
                      {prize.kind === 'voucher' ? (
                        <Ticket
                          aria-hidden="true"
                          className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.75] text-[#F27D26]"
                        />
                      ) : (
                        <div className="mt-0.5 h-4 w-4 shrink-0 overflow-hidden rounded-[999px]">
                          <img
                            src={gutLogoSrc}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            className="h-full w-full select-none object-contain"
                          />
                        </div>
                      )}
                      <span>{prize.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
