import { GraduationCap } from 'lucide-react';
import { SlideReveal, getRevealClass } from './SlideReveal';

export interface AcademicAwardSlideProps {
  logoSrc: string;
  winnerRevealed?: boolean;
  entered?: boolean;
}

const AWARD_CRITERIA = [
  {
    number: '01',
    text: 'Identidade visual consistente com os valores da marca',
  },
  {
    number: '02',
    text: 'Clareza visual e coerência na apresentação do estande',
  },
  {
    number: '03',
    text: 'Qualidade técnica na execução e domínio da entrega',
  },
  {
    number: '04',
    text: 'Originalidade e criatividade na abordagem com o público',
  },
] as const;

export function AcademicAwardSlide({
  logoSrc,
  winnerRevealed = true,
  entered = true,
}: AcademicAwardSlideProps) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
      {/* Vencedora em destaque */}
      <article
        aria-hidden={!winnerRevealed}
        className={`flex flex-col justify-between rounded-[20px] border border-[#F27D26]/55 bg-gradient-to-b from-[#F27D26]/16 via-[#221E30]/75 to-[#0F0A1F]/95 p-6 shadow-[0_24px_60px_-18px_rgba(242,125,38,0.24)] transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none sm:p-8 lg:col-span-5 ${
          winnerRevealed
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-6 opacity-0 motion-reduce:translate-y-0'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.6px] text-[#F27D26]">
            Vencedora · Escolha Acadêmica
          </span>
          <GraduationCap
            aria-hidden="true"
            className="h-6 w-6 shrink-0 stroke-[1.75] text-[#F27D26]"
          />
        </div>

        <div className="my-6 rounded-2xl bg-white px-6 py-5">
          <img
            src={logoSrc}
            alt="Logo da Agência Retina"
            draggable={false}
            className="mx-auto h-14 w-auto select-none object-contain sm:h-16"
          />
        </div>

        <div>
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.5px] text-[#9B93B2]">
            Agência premiada
          </p>
          <h3 className="font-display mt-1 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Retina
          </h3>
        </div>
      </article>

      {/* Critérios pelos quais se destacou */}
      <div className="flex flex-col justify-between gap-4 lg:col-span-7">
        <p
          className={`font-mono-tech text-[11px] font-bold uppercase tracking-[0.6px] text-[#D4CEE3] ${getRevealClass(entered, 1)}`}
        >
          Critérios de destaque
        </p>

        <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
          {AWARD_CRITERIA.map((criterion, index) => (
            <SlideReveal
              key={criterion.number}
              active={entered}
              step={index + 2}
              className="h-full"
            >
              <article className="expo-card flex h-full flex-col justify-between rounded-[16px] p-5 sm:p-6">
                <span className="font-mono-tech text-xl font-bold leading-none tabular-nums text-[#F27D26]">
                  {criterion.number}
                </span>
                <p className="font-display mt-4 text-base font-medium leading-snug text-white sm:text-lg">
                  {criterion.text}
                </p>
              </article>
            </SlideReveal>
          ))}
        </div>
      </div>
    </div>
  );
}
