import { Rocket } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DriftWall, { type DriftWallItem } from './components/DriftWall';
import { EventTimeline } from './components/EventTimeline';
import { MetricCard } from './components/MetricCard';
import OrbitImages, { type OrbitImageInput } from './components/OrbitImages';
import { SkillEvolutionChart } from './components/SkillEvolutionChart';
import { WordCloud } from './components/WordCloud';
import {
  BIG_NUMBERS,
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
  { id: 'slide-orbita', numberLabel: '02', navLabel: 'Agências' },
  { id: 'slide-galeria', numberLabel: '03', navLabel: 'Galeria' },
  { id: 'slide-metricas', numberLabel: '04', navLabel: 'Métricas' },
  { id: 'slide-cronologia', numberLabel: '05', navLabel: 'Cronologia' },
  { id: 'slide-rush', numberLabel: '06', navLabel: 'Rush' },
  { id: 'slide-agencias', numberLabel: '07', navLabel: 'Destaques e Perfis' },
  { id: 'slide-destaque', numberLabel: '08', navLabel: 'Maior Destaque' },
  { id: 'slide-evolucao', numberLabel: '09', navLabel: 'Evolução' },
];

const GALLERY_IMAGE_MODULES = import.meta.glob<string>(
  './assets/images/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  { eager: true, import: 'default' },
);

const DRIFT_WALL_ITEMS: readonly DriftWallItem[] = Object.entries(
  GALLERY_IMAGE_MODULES,
)
  .sort(([pathA], [pathB]) => pathA.localeCompare(pathB))
  .map(([path, image], index) => {
    const filename = path.split('/').pop() ?? `Foto ${index + 1}`;
    return {
      image,
      title: filename.replace(/\.[^.]+$/, ''),
    };
  });

const publicAsset = (relativePath: string) =>
  `${import.meta.env.BASE_URL}${relativePath.replace(/^\/+/, '')}`;

const AGENCY_ORBIT_IMAGES: OrbitImageInput[] = [
  { src: publicAsset('assets/aistudio/blend_cfc1748e.png'), alt: 'Agência Blend', bgColor: '#FFFFFF' },
  { src: publicAsset('assets/aistudio/beehive_2da22d39.png'), alt: 'Agência Beehive', bgColor: '#EC6236' },
  { src: publicAsset('assets/aistudio/memise_18bad15e.png'), alt: 'Agência Memise', bgColor: '#FFFFFF' },
  { src: publicAsset('assets/aistudio/zeni_60b51d3a.png'), alt: 'Agência ZeniLab', bgColor: '#FFFFFF' },
  { src: publicAsset('assets/aistudio/retina_5bf357d6.png'), alt: 'Agência Retina', bgColor: '#FFFFFF' },
  { src: publicAsset('assets/aistudio/ethos_0a54f021.png'), alt: 'Agência Ethos', bgColor: '#FFFFFF' },
];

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
  const highestTicketMetric = useMemo(() => {
    const metric = FUN_NUMBERS.find((m) => m.id === 'highest-avg-ticket')!;
    return {
      ...metric,
      value: metric.value.replace(/\s*créditos$/i, ''),
    };
  }, []);
  const avgTicketMetric = useMemo(
    () => BIG_NUMBERS.find((m) => m.id === 'avg-ticket')!,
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

        {/* SLIDE 02: Órbita das Agências ao redor da Expo PP */}
        <section
          id="slide-orbita"
          aria-label="Slide 2: Agências participantes ao redor da Expo PP"
          className="expo-slide expo-slide-ambient-orange flex min-h-dvh w-full flex-col items-center justify-center px-4 py-8 sm:px-8 sm:py-12 lg:h-dvh lg:px-14"
        >
          <div className="mx-auto flex w-full max-w-[1160px] flex-col items-center">
            <div className="mb-4 w-full text-center">
              <h2 className="expo-display-heading text-[26px] sm:text-[34px] text-white">
                6 agências movimentando a economia do evento
              </h2>
            </div>

            <div className="w-full max-w-[1040px]">
              <OrbitImages
                images={AGENCY_ORBIT_IMAGES}
                className="orbit-logos"
                shape="ellipse"
                baseWidth={1200}
                radiusX={450}
                radiusY={145}
                rotation={-8}
                duration={28}
                itemSize={174}
                itemHeightRatio={0.5}
                itemRadius="18px"
                depth={0.65}
                shadow={0.45}
                hoverScale={1.08}
                hoverSpeed={0.25}
                showPath
                pathColor="rgba(242, 125, 38, 0.28)"
                pathWidth={1.5}
                centerContent={
                  <img
                    src={publicAsset('assets/aistudio/image_f7f0da98.png')}
                    alt="Logo Expo PP"
                    draggable={false}
                    className="pointer-events-none h-14 w-auto select-none object-contain drop-shadow-[0_12px_32px_rgba(242,125,38,0.28)] sm:h-20 md:h-24"
                  />
                }
              />
            </div>
          </div>
        </section>

        {/* SLIDE 03: Galeria 3D (DriftWall) */}
        <section
          id="slide-galeria"
          aria-label="Slide 3: Galeria de momentos da Expo PP"
          className="expo-slide expo-slide-ambient-purple relative h-dvh min-h-dvh w-screen overflow-hidden p-0"
        >
          <div className="h-full w-screen">
            <DriftWall
              items={DRIFT_WALL_ITEMS}
              columns={7}
              tileWidth={260}
              tileHeight={172}
              gap={20}
              tilt={16}
              turn={-14}
              perspective={1200}
              depth={120}
              speed={42}
              direction="up"
              variance={0.45}
              parallax={0}
              lift={0}
              fade={0}
              dim={1}
              hoverEffect={false}
              fillViewport
              overlayColor="transparent"
            />
          </div>
        </section>

        {/* SLIDE 04: Principais Métricas (Big Numbers) */}
        <section
          id="slide-metricas"
          aria-label="Slide 4: Principais Métricas"
          className="expo-slide expo-slide-ambient-orange flex min-h-dvh w-full flex-col justify-center px-4 py-16 sm:px-8 lg:h-dvh lg:px-14"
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

        {/* SLIDE 05: Linha do Tempo da Noite */}
        <section
          id="slide-cronologia"
          aria-label="Slide 5: Linha do Tempo da Noite"
          className="expo-slide expo-slide-ambient-purple flex min-h-dvh w-full flex-col justify-center px-4 py-16 sm:px-8 lg:h-dvh lg:px-14"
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

        {/* SLIDE 06: O Momento de Pico (Horário de Rush) */}
        <section
          id="slide-rush"
          aria-label="Slide 6: Horário de Rush e Curva de Transações"
          className="expo-slide expo-slide-ambient-orange flex min-h-dvh w-full flex-col justify-center px-4 py-16 sm:px-8 lg:h-dvh lg:px-14"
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

        {/* SLIDE 07: Destaques de Agências, Ticket Médio e Comportamento */}
        <section
          id="slide-agencias"
          aria-label="Slide 7: Destaques e Perfis Comportamentais"
          className="expo-slide expo-slide-ambient-purple flex min-h-dvh w-full flex-col justify-center px-4 py-16 sm:px-8 lg:h-dvh lg:px-14"
        >
          <div className="mx-auto w-full max-w-[1160px]">
            <div className="mb-6">
              <h2 className="expo-display-heading text-[28px] sm:text-[38px] text-white">
                Destaques das agências e perfis de circulação
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <MetricCard metric={marathonMetric} variant="kpi" hideCharts />
              <MetricCard metric={highestTicketMetric} variant="kpi" hideCharts stackUnit />
              <MetricCard metric={avgTicketMetric} variant="kpi" stackUnit />
              <MetricCard metric={volumeMetric} variant="kpi" hideCharts />
              {PARTICIPANT_PATTERNS.map((metric) => (
                <MetricCard key={metric.id} metric={metric} variant="kpi" />
              ))}
            </div>
          </div>
        </section>

        {/* SLIDE 08: Nuvem de Palavras — Estande com Maior Destaque */}
        <section
          id="slide-destaque"
          aria-label="Slide 8: Qual estande teve maior destaque na sua opinião?"
          className="expo-slide expo-slide-ambient-orange flex min-h-dvh w-full flex-col justify-center px-4 py-12 sm:px-8 lg:h-dvh lg:px-14"
        >
          <div className="mx-auto w-full max-w-[1160px]">
            <div className="mb-5 text-center sm:mb-7">
              <h2 className="expo-display-heading mx-auto max-w-3xl text-[28px] text-white sm:text-[40px]">
                Qual estande teve maior destaque na sua opinião?
              </h2>
            </div>

            <WordCloud />
          </div>
        </section>

        {/* SLIDE 09: Evolução Pareada de Segurança nas Habilidades */}
        <section
          id="slide-evolucao"
          aria-label="Slide 9: Evolução da segurança dos alunos nas habilidades"
          className="expo-slide expo-slide-ambient-purple flex min-h-dvh w-full flex-col justify-center px-4 py-12 sm:px-8 lg:h-dvh lg:px-14"
        >
          <div className="mx-auto w-full max-w-[1160px]">
            <div className="mb-6">
              <h2 className="expo-display-heading text-[26px] text-white sm:text-[36px]">
                Evolução da segurança dos alunos durante o evento
              </h2>
            </div>

            <SkillEvolutionChart />
          </div>
        </section>
      </main>
    </div>
  );
}
