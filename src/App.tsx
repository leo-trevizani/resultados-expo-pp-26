import {
  ExternalLink,
  Rocket,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EventTimeline } from './components/EventTimeline';
import { MetricCard } from './components/MetricCard';
import {
  BIG_NUMBERS,
  EVENT_METADATA,
  FUN_NUMBERS,
  PARTICIPANT_PATTERNS,
} from './data/expoData';

interface SlideMeta {
  id: string;
  numberLabel: string;
  navLabel: string;
}

const SLIDES: readonly SlideMeta[] = [
  { id: 'slide-capa', numberLabel: '01', navLabel: 'Capa' },
  { id: 'slide-metricas', numberLabel: '02', navLabel: 'Métricas' },
  { id: 'slide-cronologia', numberLabel: '03', navLabel: 'Cronologia' },
  { id: 'slide-rush', numberLabel: '04', navLabel: 'Rush' },
  { id: 'slide-agencias', numberLabel: '05', navLabel: 'Agências' },
  { id: 'slide-ticket', numberLabel: '06', navLabel: 'Ticket Médio' },
  { id: 'slide-comportamento', numberLabel: '07', navLabel: 'Comportamento' },
];

const POST_EVENT_FORM_URL = 'https://forms.gle/UCGH6Pug6AW7fHS66';

export default function App() {
  const deckRef = useRef<HTMLDivElement>(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  const rushMetric = useMemo(
    () => FUN_NUMBERS.find((m) => m.id === 'rush-hour')!,
    [],
  );
  const marathonMetric = useMemo(
    () => FUN_NUMBERS.find((m) => m.id === 'marathon')!,
    [],
  );
  const volumeMetric = useMemo(
    () => FUN_NUMBERS.find((m) => m.id === 'volume-champion')!,
    [],
  );
  const earlyBirdMetric = useMemo(
    () => FUN_NUMBERS.find((m) => m.id === 'early-bird')!,
    [],
  );
  const nightFlightMetric = useMemo(
    () => FUN_NUMBERS.find((m) => m.id === 'night-flight')!,
    [],
  );
  const highestTicketMetric = useMemo(
    () => FUN_NUMBERS.find((m) => m.id === 'highest-avg-ticket')!,
    [],
  );
  const avgTicketMetric = useMemo(
    () => BIG_NUMBERS.find((m) => m.id === 'avg-ticket')!,
    [],
  );
  const avgSpendMetric = useMemo(
    () => BIG_NUMBERS.find((m) => m.id === 'avg-spend-visitor')!,
    [],
  );

  const scrollToSlide = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(SLIDES.length - 1, index));
    const targetId = SLIDES[clamped].id;
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSlideIndex(clamped);
    }
  }, []);

  useEffect(() => {
    const container = deckRef.current;
    if (!container) return;

    const sectionElements = SLIDES.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null,
    );

    const observer = new IntersectionObserver(
      (entries) => {
        let bestEntry: IntersectionObserverEntry | null = null;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (!bestEntry || entry.intersectionRatio > bestEntry.intersectionRatio) {
              bestEntry = entry;
            }
          }
        }
        if (bestEntry) {
          const idx = SLIDES.findIndex((s) => s.id === bestEntry!.target.id);
          if (idx !== -1) {
            setActiveSlideIndex(idx);
          }
        }
      },
      {
        root: container,
        threshold: [0.35, 0.6, 0.85],
      },
    );

    for (const el of sectionElements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (
        event.key === 'ArrowDown' ||
        event.key === 'PageDown' ||
        event.key === 'ArrowRight'
      ) {
        event.preventDefault();
        scrollToSlide(activeSlideIndex + 1);
      } else if (
        event.key === 'ArrowUp' ||
        event.key === 'PageUp' ||
        event.key === 'ArrowLeft'
      ) {
        event.preventDefault();
        scrollToSlide(activeSlideIndex - 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        scrollToSlide(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        scrollToSlide(SLIDES.length - 1);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeSlideIndex, scrollToSlide]);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#0F0A1F] text-white">
      {/* Right-Edge Slide Progress Rail (Desktop) */}
      <aside
        aria-label="Progresso dos slides"
        className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 md:flex xl:right-6"
      >
        {SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeSlideIndex;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => scrollToSlide(idx)}
              aria-label={`Ir para slide ${slide.numberLabel}: ${slide.navLabel}`}
              aria-current={isCurrent ? 'step' : undefined}
              className="group flex items-center justify-center rounded-full p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F27D26]"
            >
              <span
                aria-hidden="true"
                className={`block rounded-full transition-all duration-150 ${
                  isCurrent
                    ? 'h-6 w-2 bg-[#F27D26]'
                    : 'h-2 w-2 bg-[#382F52] group-hover:bg-[#9B93B2]'
                }`}
              />
            </button>
          );
        })}
      </aside>

      {/* Scroll-Snap Presentation Container */}
      <main
        ref={deckRef}
        className="expo-deck-viewport h-dvh w-full overflow-y-auto overflow-x-hidden"
      >
        {/* SLIDE 01: Capa */}
        <section
          id="slide-capa"
          aria-label="Slide 1: Capa Expo PP"
          className="expo-slide expo-slide-cover-bg relative flex min-h-dvh w-full flex-col justify-between px-4 pt-12 pb-5 sm:px-8 lg:h-dvh lg:px-14"
        >
          <div className="z-10 my-auto flex flex-col items-center justify-center space-y-7 py-6 text-center">
            <div className="relative flex h-28 w-28 items-center justify-center rounded-[30px] bg-gradient-to-tr from-[#F27D26] to-[#7C3AED] shadow-[0_24px_60px_-12px_rgba(242,125,38,0.28)] sm:h-36 sm:w-36 sm:rounded-[36px]">
              <Rocket
                className="h-14 w-14 stroke-[1.5] text-white sm:h-16 sm:w-16"
                aria-hidden="true"
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-[#0F0A1F] bg-[#F27D26] sm:h-8 sm:w-8"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-white" />
              </div>
            </div>

            <div className="space-y-4">
              <h1 className="font-display bg-gradient-to-r from-white via-slate-100 to-[#F27D26] bg-clip-text text-6xl font-black leading-[0.95] tracking-tighter text-transparent sm:text-7xl md:text-8xl">
                EXPO PP
              </h1>
              <div
                aria-hidden="true"
                className="mx-auto h-px w-24 bg-gradient-to-r from-transparent via-[#F27D26]/65 to-transparent"
              />
              <p className="mx-auto max-w-xl text-base leading-relaxed text-[#D4CEE3] sm:text-lg md:text-xl">
                Transformando a produção acadêmica em experiência de mercado através de economia digital.
              </p>
            </div>
          </div>

          <footer className="z-10 mx-auto w-full max-w-[1160px] border-t border-[#251F35]/70 pt-3.5">
            <div className="flex w-full items-center justify-between gap-4 text-[11px] text-[#9B93B2] sm:text-xs">
              <span>Planejamento e Produção de Eventos</span>
              <span className="shrink-0">© Leo Trevizani</span>
            </div>
          </footer>
        </section>

        {/* SLIDE 02: Principais Métricas (Big Numbers) */}
        <section
          id="slide-metricas"
          aria-label="Slide 2: Principais Métricas"
          className="expo-slide expo-slide-ambient-purple flex min-h-dvh w-full flex-col justify-center px-4 py-16 sm:px-8 lg:h-dvh lg:px-14"
        >
          <div className="mx-auto w-full max-w-[1160px]">
            <div className="mb-6">
              <h2 className="expo-display-heading text-[28px] sm:text-[38px] text-white">
                O retrato geral das 269 operações válidas
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                'total-credits',
                'total-transactions',
                'unique-participants',
                'avg-ticket',
                'tx-per-minute',
                'avg-spend-visitor',
              ]
                .map((id) => BIG_NUMBERS.find((m) => m.id === id)!)
                .map((metric) => (
                  <MetricCard key={metric.id} metric={metric} variant="kpi" />
                ))}
            </div>
          </div>
        </section>

        {/* SLIDE 03: Linha do Tempo da Noite */}
        <section
          id="slide-cronologia"
          aria-label="Slide 3: Linha do Tempo da Noite"
          className="expo-slide expo-slide-ambient-orange flex min-h-dvh w-full flex-col justify-center px-4 py-16 sm:px-8 lg:h-dvh lg:px-14"
        >
          <div className="mx-auto w-full max-w-[1160px]">
            <div className="mb-6">
              <h2 className="expo-display-heading text-[28px] sm:text-[38px] text-white">
                183 minutos de movimentação contínua
              </h2>
            </div>

            <div className="flex flex-col gap-4">
              <EventTimeline />

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <MetricCard metric={earlyBirdMetric} variant="tile" />
                <MetricCard metric={nightFlightMetric} variant="tile" />
              </div>
            </div>
          </div>
        </section>

        {/* SLIDE 04: O Momento de Pico (Horário de Rush) */}
        <section
          id="slide-rush"
          aria-label="Slide 4: Horário de Rush e Curva de Transações"
          className="expo-slide expo-slide-ambient-purple flex min-h-dvh w-full flex-col justify-center px-4 py-16 sm:px-8 lg:h-dvh lg:px-14"
        >
          <div className="mx-auto w-full max-w-[1160px]">
            <div className="mb-6">
              <h2 className="expo-display-heading text-[28px] sm:text-[38px] text-white">
                Horário de Rush: 10 transações no mesmo minuto
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
              <div className="expo-card flex flex-col justify-center rounded-[16px] p-6 lg:col-span-4">
                <p className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.6px] text-[#F27D26]">
                  Minuto mais caótico
                </p>
                <p className="font-display mt-2 text-[58px] font-bold leading-none tracking-[-0.03em] tabular-nums text-white sm:text-[72px]">
                  20h57
                </p>
                <p className="font-mono-tech mt-2 text-[12px] font-bold uppercase tracking-[0.5px] text-[#D4CEE3]">
                  10 operações simultâneas
                </p>
                <p className="mt-4 text-[14px] leading-[1.6] text-[#D4CEE3]">
                  A curva ganhou tração após as 20h15 e atingiu seu ápice entre{' '}
                  <span className="font-mono-tech font-bold text-white">20h45 e 20h59</span>,
                  concentrando{' '}
                  <span className="font-mono-tech font-bold text-[#F27D26]">52 operações</span>{' '}
                  (19,3% de todo o evento) em apenas 15 minutos.
                </p>
              </div>

              <div className="lg:col-span-8">
                <MetricCard
                  metric={rushMetric}
                  variant="kpi"
                  className="h-full"
                />
              </div>
            </div>
          </div>
        </section>

        {/* SLIDE 05: Duração e Volume por Agência */}
        <section
          id="slide-agencias"
          aria-label="Slide 5: Duração e Volume por Agência"
          className="expo-slide expo-slide-ambient-orange flex min-h-dvh w-full flex-col justify-center px-4 py-16 sm:px-8 lg:h-dvh lg:px-14"
        >
          <div className="mx-auto w-full max-w-[1160px]">
            <div className="mb-6">
              <h2 className="expo-display-heading text-[28px] sm:text-[36px] text-white">
                Persistência no tempo e volume de operações
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <MetricCard metric={marathonMetric} variant="tile" />
              <MetricCard metric={volumeMetric} variant="tile" />
            </div>
          </div>
        </section>

        {/* SLIDE 06: Ticket Médio por Operação */}
        <section
          id="slide-ticket"
          aria-label="Slide 6: Ticket Médio por Operação"
          className="expo-slide expo-slide-ambient-purple flex min-h-dvh w-full flex-col justify-center px-4 py-16 sm:px-8 lg:h-dvh lg:px-14"
        >
          <div className="mx-auto w-full max-w-[1160px]">
            <div className="mb-6">
              <h2 className="expo-display-heading text-[28px] sm:text-[38px] text-white">
                Ticket médio por operação sem ranking financeiro
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
                <MetricCard metric={avgTicketMetric} variant="row" />
                <MetricCard metric={avgSpendMetric} variant="row" />
              </div>

              <div className="lg:col-span-7">
                <MetricCard
                  metric={highestTicketMetric}
                  variant="tile"
                  className="h-full"
                />
              </div>
            </div>
          </div>
        </section>

        {/* SLIDE 07: Padrões Comportamentais & Encerramento */}
        <section
          id="slide-comportamento"
          aria-label="Slide 7: Padrões Comportamentais e Encerramento"
          className="expo-slide expo-slide-cover-bg flex min-h-dvh w-full flex-col justify-center px-4 py-16 sm:px-8 lg:h-dvh lg:px-14"
        >
          <div className="mx-auto w-full max-w-[1160px]">
            <div className="mb-6">
              <h2 className="expo-display-heading text-[28px] sm:text-[38px] text-white">
                Perfis de circulação e feedback do evento
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {PARTICIPANT_PATTERNS.map((metric) => (
                <MetricCard key={metric.id} metric={metric} variant="kpi" />
              ))}
            </div>

            <div className="expo-card mt-5 flex flex-col gap-4 rounded-[16px] p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 text-[13px] font-medium text-[#E7E2F3]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#F27D26]" aria-hidden="true" />
                  <span>{EVENT_METADATA.privacyNote}</span>
                </div>
                <p className="mt-2 text-[13px] leading-[1.55] text-[#9B93B2]">
                  Obrigado por participar da Expo PP 2026. Compartilhe sua avaliação no formulário oficial pós-evento.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollToSlide(0)}
                  className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-[10px] border border-[#251F35] bg-[#161126] px-4 text-[13px] font-medium text-[#D4CEE3] transition-colors duration-150 hover:border-[#F27D26]/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F27D26]"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Voltar ao início</span>
                </button>

                <a
                  href={POST_EVENT_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-display inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-[10px] bg-[#F27D26] px-5 text-[12px] font-bold uppercase tracking-[1px] text-[#0F0A1F] shadow-[0_10px_15px_-3px_oklab(0.710617_0.106104_0.132957/0.22)] transition-colors duration-150 hover:bg-[#FF9142] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>Responder Formulário</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
