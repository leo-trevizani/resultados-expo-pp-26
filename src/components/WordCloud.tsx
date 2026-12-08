export interface WordCloudTerm {
  id: string;
  label: string;
  weight: number;
  band: 1 | 2 | 3 | 4 | 5;
  tone: 'hero' | 'white' | 'orange' | 'purple' | 'muted';
  offsetClass?: string;
}

export const STAND_HIGHLIGHT_CLOUD_TERMS: readonly WordCloudTerm[] = [
  // Faixa 1 (topo da nuvem)
  {
    id: 'preto',
    label: 'Preto',
    weight: 2,
    band: 1,
    tone: 'muted',
    offsetClass: 'sm:translate-y-0.5',
  },
  {
    id: 'agencia-brasilidade',
    label: 'Agência de brasilidade',
    weight: 2,
    band: 1,
    tone: 'purple',
    offsetClass: 'sm:-translate-y-1',
  },
  {
    id: 'matcha',
    label: 'Matcha',
    weight: 2,
    band: 1,
    tone: 'orange',
    offsetClass: 'sm:translate-y-0.5',
  },
  {
    id: 'meninas-laranjas',
    label: 'Meninas laranjas',
    weight: 2,
    band: 1,
    tone: 'muted',
    offsetClass: 'sm:-translate-y-0.5',
  },

  // Faixa 2 (ombro superior)
  {
    id: 'estande-preto',
    label: 'Estande preto',
    weight: 4,
    band: 2,
    tone: 'white',
    offsetClass: 'sm:translate-y-1',
  },
  {
    id: 'mel',
    label: 'Mel',
    weight: 2,
    band: 2,
    tone: 'orange',
    offsetClass: 'sm:-translate-y-1',
  },
  {
    id: 'agencia-do-red-bull',
    label: 'Agência do Red Bull',
    weight: 2,
    band: 2,
    tone: 'muted',
    offsetClass: 'sm:translate-y-0.5',
  },
  {
    id: 'memise',
    label: 'Memise',
    weight: 6,
    band: 2,
    tone: 'purple',
  },
  {
    id: 'post-it',
    label: 'Post-it',
    weight: 2,
    band: 2,
    tone: 'white',
    offsetClass: 'sm:-translate-y-1',
  },
  {
    id: 'meninas-do-mel',
    label: 'Meninas do mel',
    weight: 4,
    band: 2,
    tone: 'orange',
    offsetClass: 'sm:translate-y-1',
  },
  {
    id: 'roleta',
    label: 'Roleta',
    weight: 2,
    band: 2,
    tone: 'purple',
    offsetClass: 'sm:-translate-y-0.5',
  },

  // Faixa 3 (núcleo central da nuvem)
  {
    id: 'estande-laranja',
    label: 'Estande laranja',
    weight: 4,
    band: 3,
    tone: 'orange',
    offsetClass: 'sm:translate-y-1',
  },
  {
    id: 'zenilab',
    label: 'ZeniLab',
    weight: 2,
    band: 3,
    tone: 'purple',
    offsetClass: 'sm:-translate-y-1',
  },
  {
    id: 'retina',
    label: 'Retina',
    weight: 20,
    band: 3,
    tone: 'hero',
  },
  {
    id: 'laranja',
    label: 'Laranja',
    weight: 2,
    band: 3,
    tone: 'orange',
    offsetClass: 'sm:translate-y-1',
  },
  {
    id: 'ethos',
    label: 'Ethos',
    weight: 8,
    band: 3,
    tone: 'white',
    offsetClass: 'sm:-translate-y-1',
  },

  // Faixa 4 (ombro inferior)
  {
    id: 'agencia-do-cha',
    label: 'Agência do chá',
    weight: 2,
    band: 4,
    tone: 'purple',
    offsetClass: 'sm:-translate-y-0.5',
  },
  {
    id: 'comida-de-gato',
    label: 'Comida de gato',
    weight: 4,
    band: 4,
    tone: 'white',
    offsetClass: 'sm:translate-y-1',
  },
  {
    id: 'quiz-das-marcas',
    label: 'Quiz das marcas',
    weight: 2,
    band: 4,
    tone: 'muted',
    offsetClass: 'sm:-translate-y-1',
  },
  {
    id: 'estande-de-moda',
    label: 'Estande de moda',
    weight: 2,
    band: 4,
    tone: 'muted',
    offsetClass: 'sm:translate-y-0.5',
  },
  {
    id: 'red-bull',
    label: 'Red Bull',
    weight: 2,
    band: 4,
    tone: 'orange',
    offsetClass: 'sm:-translate-y-0.5',
  },
  {
    id: 'agencia-da-roleta',
    label: 'Agência da roleta',
    weight: 2,
    band: 4,
    tone: 'purple',
    offsetClass: 'sm:translate-y-1',
  },
  {
    id: 'estande-do-sorteio',
    label: 'Estande do sorteio',
    weight: 2,
    band: 4,
    tone: 'muted',
    offsetClass: 'sm:-translate-y-0.5',
  },

  // Faixa 5 (base da nuvem)
  {
    id: 'petisco',
    label: 'Petisco',
    weight: 2,
    band: 5,
    tone: 'muted',
    offsetClass: 'sm:translate-y-0.5',
  },
  {
    id: 'o-que-tinha-o-quiz',
    label: 'O que tinha o quiz',
    weight: 2,
    band: 5,
    tone: 'purple',
    offsetClass: 'sm:-translate-y-0.5',
  },
  {
    id: 'manequim',
    label: 'Manequim',
    weight: 2,
    band: 5,
    tone: 'muted',
    offsetClass: 'sm:translate-y-0.5',
  },
  {
    id: 'sorteio',
    label: 'Sorteio',
    weight: 2,
    band: 5,
    tone: 'orange',
    offsetClass: 'sm:-translate-y-0.5',
  },
  {
    id: 'agencia-de-moda',
    label: 'Agência de moda',
    weight: 2,
    band: 5,
    tone: 'muted',
    offsetClass: 'sm:translate-y-0.5',
  },
  {
    id: 'estande-do-manequim',
    label: 'Estande do manequim',
    weight: 2,
    band: 5,
    tone: 'purple',
    offsetClass: 'sm:-translate-y-0.5',
  },
];

function getTermTypographyClasses(weight: number): string {
  if (weight >= 20) {
    return 'font-display text-[66px] font-black leading-[0.88] tracking-[-0.045em] sm:text-[100px] md:text-[126px]';
  }
  if (weight >= 8) {
    return 'font-display text-[38px] font-bold leading-none tracking-[-0.03em] sm:text-[54px] md:text-[66px]';
  }
  if (weight >= 6) {
    return 'font-display text-[30px] font-bold leading-none tracking-[-0.03em] sm:text-[42px] md:text-[50px]';
  }
  if (weight >= 4) {
    return 'font-display text-[19px] font-semibold leading-tight tracking-[-0.02em] sm:text-[23px] md:text-[26px]';
  }
  return 'font-sans-body text-[13px] font-medium leading-tight tracking-[-0.01em] sm:text-[14px] md:text-[15px]';
}

function getLabelColorClasses(tone: WordCloudTerm['tone'], weight: number): string {
  if (tone === 'hero') {
    return 'expo-gradient-text drop-shadow-[0_14px_40px_rgba(242,125,38,0.32)]';
  }
  if (tone === 'orange') {
    return weight >= 4 ? 'text-[#FDBA74]' : 'text-[#F27D26]/80';
  }
  if (tone === 'purple') {
    return weight >= 6 ? 'text-[#C4B5FD]' : 'text-[#B8A9E8]/85';
  }
  if (tone === 'white') {
    return weight >= 8 ? 'text-white' : 'text-[#EDE8F7]';
  }
  return 'text-[#9B93B2]';
}

import { getRevealClass } from './SlideReveal';

interface WordCloudProps {
  terms?: readonly WordCloudTerm[];
  entered?: boolean;
}

const BAND_REVEAL_STEP: Record<1 | 2 | 3 | 4 | 5, number> = {
  3: 1,
  2: 2,
  4: 2,
  1: 3,
  5: 3,
};

export function WordCloud({
  terms = STAND_HIGHLIGHT_CLOUD_TERMS,
  entered = true,
}: WordCloudProps) {
  const bands: Array<1 | 2 | 3 | 4 | 5> = [1, 2, 3, 4, 5];

  return (
    <div
      role="list"
      aria-label="Nuvem de palavras dos estandes com maior destaque"
      className="relative mx-auto flex w-full max-w-[1140px] flex-col items-center justify-center gap-y-3 py-2 sm:gap-y-4 sm:py-4"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F27D26]/12 blur-[90px] sm:h-88 sm:w-[500px]"
      />

      {bands.map((band) => {
        const bandTerms = terms.filter((t) => t.band === band);
        const maxWidthClass =
          band === 1 || band === 5
            ? 'max-w-[820px]'
            : band === 2 || band === 4
              ? 'max-w-[1040px]'
              : 'max-w-[1140px]';

        return (
          <div
            key={band}
            className={`relative z-10 flex w-full ${maxWidthClass} flex-wrap items-baseline justify-center gap-x-5 gap-y-2 sm:gap-x-8 sm:gap-y-3 ${getRevealClass(entered, BAND_REVEAL_STEP[band])}`}
          >
            {bandTerms.map((term) => (
              <div
                key={term.id}
                role="listitem"
                className={`inline-flex items-baseline whitespace-nowrap transition-transform duration-200 ${term.offsetClass ?? ''}`}
              >
                <span
                  className={`${getTermTypographyClasses(term.weight)} ${getLabelColorClasses(term.tone, term.weight)}`}
                >
                  {term.label}
                </span>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
