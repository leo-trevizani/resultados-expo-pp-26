import { QrCode, Rocket } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AcademicAwardSlide } from './components/AcademicAwardSlide';
import { AgencyPodiumRanking } from './components/AgencyPodiumRanking';
import DriftWall, { type DriftWallItem } from './components/DriftWall';
import { MetricCard } from './components/MetricCard';
import OrbitImages, { type OrbitImageInput } from './components/OrbitImages';
import { SkillEvolutionChart } from './components/SkillEvolutionChart';
import { SlideReveal, getRevealClass } from './components/SlideReveal';
import { SubtleConfetti } from './components/SubtleConfetti';
import { WinnersPrizesSlide } from './components/WinnersPrizesSlide';
import { WordCloud } from './components/WordCloud';
import { BIG_NUMBERS } from './data/expoData';

interface SlideMeta {
  id: string;
  numberLabel: string;
  navLabel: string;
}

const SLIDES: readonly SlideMeta[] = [
  { id: 'slide-capa', numberLabel: '01', navLabel: 'Capa' },
  { id: 'slide-dinamica', numberLabel: '02', navLabel: 'Dinâmica' },
  { id: 'slide-orbita', numberLabel: '03', navLabel: 'Agências' },
  { id: 'slide-galeria', numberLabel: '04', navLabel: 'Galeria' },
  { id: 'slide-metricas', numberLabel: '05', navLabel: 'Métricas' },
  { id: 'slide-destaque', numberLabel: '06', navLabel: 'Maior Destaque' },
  { id: 'slide-evolucao', numberLabel: '07', navLabel: 'Evolução' },
  { id: 'slide-ranking', numberLabel: '08', navLabel: 'Ranking' },
  { id: 'slide-premio-academico', numberLabel: '09', navLabel: 'Escolha Acadêmica' },
  { id: 'slide-premiacao', numberLabel: '10', navLabel: 'Premiação' },
  { id: 'slide-gut-marcas', numberLabel: '11', navLabel: 'GUT by Globant' },
  { id: 'slide-encerramento', numberLabel: '12', navLabel: 'Encerramento' },
];

const GALLERY_IMAGE_MODULES = import.meta.glob<string>(
  './assets/images/Expo_PP_*.webp',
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
      title: filename.replace(/\.[^.]+$/, '').replace(/_/g, ' '),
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

const EVENT_DYNAMICS_SCREENS = [
  {
    src: publicAsset('assets/aistudio/iPhone_18_Pro_-_1_56a7c7b5.png'),
    alt: 'Carteira Digital — Saldo inicial de 1.000 créditos e botão Escanear QR Code',
  },
  {
    src: publicAsset('assets/aistudio/iPhone_18_Pro_-_2_85ee3e8a.png'),
    alt: 'Tela de investimento em Agência com teto de 900 créditos e confirmação de apoio',
  },
  {
    src: publicAsset('assets/aistudio/iPhone_18_Pro_-_3_ea57cd67.png'),
    alt: 'Tela de confirmação Apoio Enviado com comprovante autenticado',
  },
] as const;

const RANKING_SLIDE_INDEX = SLIDES.findIndex((s) => s.id === 'slide-ranking');
const ACADEMIC_AWARD_SLIDE_INDEX = SLIDES.findIndex(
  (s) => s.id === 'slide-premio-academico',
);

export default function App() {
  const deckRef = useRef<HTMLDivElement>(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [enteredSlides, setEnteredSlides] = useState<Record<number, boolean>>({
    0: true,
  });
  const [rankingRevealStep, setRankingRevealStep] = useState(0);
  const [academicWinnerRevealed, setAcademicWinnerRevealed] = useState(false);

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
        setEnteredSlides((prev) => {
          let changed = false;
          const next = { ...prev };
          for (const entry of entries) {
            const idx = SLIDES.findIndex((s) => s.id === entry.target.id);
            if (idx === -1) continue;
            if (!entry.isIntersecting) {
              if (next[idx]) {
                next[idx] = false;
                changed = true;
              }
            } else if (entry.intersectionRatio >= 0.12) {
              if (!next[idx]) {
                next[idx] = true;
                changed = true;
              }
            }
          }
          return changed ? next : prev;
        });

        let bestEntry: IntersectionObserverEntry | null = null;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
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
        rootMargin: '-2px 0px -2px 0px',
        threshold: [0, 0.12, 0.35, 0.6, 0.85],
      },
    );

    for (const el of sectionElements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (activeSlideIndex !== RANKING_SLIDE_INDEX) {
      setRankingRevealStep(0);
    }
    if (activeSlideIndex !== ACADEMIC_AWARD_SLIDE_INDEX) {
      setAcademicWinnerRevealed(false);
    }
  }, [activeSlideIndex]);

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
        if (activeSlideIndex === RANKING_SLIDE_INDEX && rankingRevealStep < 3) {
          setRankingRevealStep((prev) => Math.min(3, prev + 1));
          return;
        }
        if (
          activeSlideIndex === ACADEMIC_AWARD_SLIDE_INDEX &&
          !academicWinnerRevealed
        ) {
          setAcademicWinnerRevealed(true);
          return;
        }
        scrollToSlide(activeSlideIndex + 1);
      } else if (
        event.key === 'ArrowUp' ||
        event.key === 'PageUp' ||
        event.key === 'ArrowLeft'
      ) {
        event.preventDefault();
        if (activeSlideIndex === RANKING_SLIDE_INDEX && rankingRevealStep > 0) {
          setRankingRevealStep((prev) => Math.max(0, prev - 1));
          return;
        }
        if (
          activeSlideIndex === ACADEMIC_AWARD_SLIDE_INDEX &&
          academicWinnerRevealed
        ) {
          setAcademicWinnerRevealed(false);
          return;
        }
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
  }, [
    activeSlideIndex,
    rankingRevealStep,
    academicWinnerRevealed,
    scrollToSlide,
  ]);

  const isWinnerConfettiActive =
    (activeSlideIndex === RANKING_SLIDE_INDEX && rankingRevealStep >= 3) ||
    (activeSlideIndex === ACADEMIC_AWARD_SLIDE_INDEX && academicWinnerRevealed);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#0F0A1F] text-white">
      <SubtleConfetti active={isWinnerConfettiActive} />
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
            <div
              className={`relative flex h-28 w-28 items-center justify-center rounded-[30px] bg-gradient-to-tr from-[#F27D26] to-[#7C3AED] shadow-[0_24px_60px_-12px_rgba(242,125,38,0.28)] sm:h-36 sm:w-36 sm:rounded-[36px] ${getRevealClass(Boolean(enteredSlides[0]), 0)}`}
            >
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
              <h1
                className={`font-display bg-gradient-to-r from-white via-slate-100 to-[#F27D26] bg-clip-text text-6xl font-black leading-[0.95] tracking-tighter text-transparent sm:text-7xl md:text-8xl ${getRevealClass(Boolean(enteredSlides[0]), 1)}`}
              >
                EXPO PP
              </h1>
              <div
                aria-hidden="true"
                className={`mx-auto h-px w-24 bg-gradient-to-r from-transparent via-[#F27D26]/65 to-transparent ${getRevealClass(Boolean(enteredSlides[0]), 2)}`}
              />
              <p
                className={`mx-auto max-w-xl text-base leading-relaxed text-[#D4CEE3] sm:text-lg md:text-xl ${getRevealClass(Boolean(enteredSlides[0]), 2)}`}
              >
                Transformando a produção acadêmica em experiência de mercado através de economia digital.
              </p>
            </div>
          </div>

          <footer
            className={`z-10 mx-auto w-full max-w-[1160px] border-t border-[#251F35]/70 pt-3.5 ${getRevealClass(Boolean(enteredSlides[0]), 3)}`}
          >
            <div className="flex w-full items-center justify-between gap-4 text-[11px] text-[#9B93B2] sm:text-xs">
              <span>Planejamento e Produção de Eventos</span>
              <span className="shrink-0">© Leo Trevizani</span>
            </div>
          </footer>
        </section>

        {/* SLIDE 02: Dinâmica do Evento (Telas do App) */}
        <section
          id="slide-dinamica"
          aria-label="Slide 2: Aplicativo Expo PP 26"
          className="expo-slide expo-slide-ambient-purple relative flex h-dvh min-h-dvh w-full flex-col justify-end gap-8 overflow-hidden px-4 pt-10 pb-0 sm:gap-10 sm:px-8 lg:px-14"
        >
          <div className="mx-auto w-full max-w-[1160px] text-center">
            <h2
              className={`expo-display-heading text-[28px] text-white sm:text-[38px] ${getRevealClass(Boolean(enteredSlides[1]), 0)}`}
            >
              Aplicativo Expo PP 26
            </h2>
          </div>

          <div className="mx-auto -mb-10 flex w-full max-w-[1200px] items-end justify-center gap-3 sm:gap-6 lg:gap-10">
            {EVENT_DYNAMICS_SCREENS.map((screen, index) => (
              <img
                key={screen.src}
                src={screen.src}
                alt={screen.alt}
                draggable={false}
                className={`h-auto max-h-[76dvh] min-w-0 w-auto max-w-[31%] select-none object-contain ${getRevealClass(Boolean(enteredSlides[1]), index + 1)}`}
              />
            ))}
          </div>
        </section>

        {/* SLIDE 03: Órbita das Agências ao redor da Expo PP */}
        <section
          id="slide-orbita"
          aria-label="Slide 3: Agências participantes ao redor da Expo PP"
          className="expo-slide expo-slide-ambient-orange flex min-h-dvh w-full flex-col items-center justify-center px-4 py-8 sm:px-8 sm:py-12 lg:h-dvh lg:px-14"
        >
          <div className="mx-auto flex w-full max-w-[1160px] flex-col items-center">
            <div className="mb-4 w-full text-center">
              <h2
                className={`expo-display-heading text-[26px] text-white sm:text-[34px] ${getRevealClass(Boolean(enteredSlides[2]), 0)}`}
              >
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

        {/* SLIDE 04: Galeria 3D (DriftWall) */}
        <section
          id="slide-galeria"
          aria-label="Slide 4: Galeria de momentos da Expo PP"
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

        {/* SLIDE 05: Principais Métricas (Big Numbers) */}
        <section
          id="slide-metricas"
          aria-label="Slide 5: Principais Métricas"
          className="expo-slide expo-slide-ambient-orange flex min-h-dvh w-full flex-col justify-center px-4 py-16 sm:px-8 lg:h-dvh lg:px-14"
        >
          <div className="mx-auto w-full max-w-[1160px]">
            <div className="mb-6">
              <h2
                className={`expo-display-heading text-[28px] text-white sm:text-[38px] ${getRevealClass(Boolean(enteredSlides[4]), 0)}`}
              >
                O retrato geral das 269 operações válidas
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_252px] lg:items-stretch">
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
                  .map((metric, index) => (
                    <SlideReveal
                      key={metric.id}
                      active={Boolean(enteredSlides[4])}
                      step={index + 1}
                      className="h-full"
                    >
                      <MetricCard
                        metric={metric}
                        variant="kpi"
                        className="h-full"
                      />
                    </SlideReveal>
                  ))}
              </div>

              <SlideReveal
                active={Boolean(enteredSlides[4])}
                step={7}
                className="h-full"
              >
                <aside
                  aria-label="QR Code para acessar o restante dos dados"
                  className="expo-card expo-card-purple flex h-full flex-col items-center justify-between gap-4 rounded-[16px] p-5 sm:flex-row sm:p-6 lg:flex-col"
                >
                  <div className="flex w-full flex-col gap-1.5 sm:w-auto lg:w-full">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[#251F35] bg-[#0F0A1F] text-[#F27D26]">
                        <QrCode className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <h3 className="text-[13px] font-bold leading-[1.35] text-[#E7E2F3] sm:text-[14px]">
                        Restante dos dados
                      </h3>
                    </div>
                    <p className="text-xs leading-snug text-[#9B93B2] lg:hidden">
                      Aponte a câmera para ver a análise completa
                    </p>
                  </div>

                  <div className="aspect-square w-40 shrink-0 rounded-[14px] bg-white p-2.5 lg:w-full lg:max-w-[192px]">
                    <img
                      src={publicAsset('assets/aistudio/image_2537271d.png')}
                      alt="QR Code para acessar o restante dos dados da Expo PP"
                      draggable={false}
                      className="h-full w-full select-none object-contain"
                    />
                  </div>

                  <p className="hidden text-center text-xs leading-snug text-[#9B93B2] lg:block">
                    Aponte a câmera para ver a análise completa
                  </p>
                </aside>
              </SlideReveal>
            </div>
          </div>
        </section>

        {/* SLIDE 06: Nuvem de Palavras — Estande com Maior Destaque */}
        <section
          id="slide-destaque"
          aria-label="Slide 6: Qual estande teve maior destaque na sua opinião?"
          className="expo-slide expo-slide-ambient-purple flex min-h-dvh w-full flex-col justify-center px-4 py-12 sm:px-8 lg:h-dvh lg:px-14"
        >
          <div className="mx-auto w-full max-w-[1160px]">
            <div className="mb-5 text-center sm:mb-7">
              <h2
                className={`expo-display-heading mx-auto max-w-3xl text-[28px] text-white sm:text-[40px] ${getRevealClass(Boolean(enteredSlides[5]), 0)}`}
              >
                Qual estande teve maior destaque na sua opinião?
              </h2>
            </div>

            <WordCloud entered={Boolean(enteredSlides[5])} />
          </div>
        </section>

        {/* SLIDE 07: Evolução Pareada de Segurança nas Habilidades */}
        <section
          id="slide-evolucao"
          aria-label="Slide 7: Evolução da segurança dos alunos nas habilidades"
          className="expo-slide expo-slide-ambient-orange flex min-h-dvh w-full flex-col justify-center px-4 py-12 sm:px-8 lg:h-dvh lg:px-14"
        >
          <div className="mx-auto w-full max-w-[1160px]">
            <div className="mb-6">
              <h2
                className={`expo-display-heading text-[26px] text-white sm:text-[36px] ${getRevealClass(Boolean(enteredSlides[6]), 0)}`}
              >
                Evolução da segurança dos alunos durante o evento
              </h2>
            </div>

            <SkillEvolutionChart entered={Boolean(enteredSlides[6])} />
          </div>
        </section>

        {/* SLIDE 08: Ranking Final das Agências (Pódio) */}
        <section
          id="slide-ranking"
          aria-label="Slide 8: Ranking das Agências por Créditos Acumulados"
          className="expo-slide expo-slide-ambient-purple flex min-h-dvh w-full flex-col justify-center px-4 py-12 sm:px-8 lg:h-dvh lg:px-14"
        >
          <div className="mx-auto w-full max-w-[1160px]">
            <div className="mb-7 text-center sm:mb-9">
              <h2
                className={`expo-display-heading text-[28px] text-white sm:text-[38px] ${getRevealClass(Boolean(enteredSlides[7]), 0)}`}
              >
                Ranking das agências
              </h2>
            </div>

            <AgencyPodiumRanking revealStep={rankingRevealStep} />
          </div>
        </section>

        {/* SLIDE 09: Prêmio Escolha Acadêmica (Retina) */}
        <section
          id="slide-premio-academico"
          aria-label="Slide 9: Prêmio Escolha Acadêmica — Retina"
          className="expo-slide expo-slide-ambient-orange flex min-h-dvh w-full flex-col justify-center px-4 py-12 sm:px-8 lg:h-dvh lg:px-14"
        >
          <div className="mx-auto w-full max-w-[1160px]">
            <div className="mb-7 sm:mb-9">
              <h2
                className={`expo-display-heading text-[28px] text-white sm:text-[38px] ${getRevealClass(Boolean(enteredSlides[8]), 0)}`}
              >
                Prêmio Escolha Acadêmica
              </h2>
            </div>

            <AcademicAwardSlide
              logoSrc={publicAsset('assets/aistudio/retina_5bf357d6.png')}
              winnerRevealed={academicWinnerRevealed}
              entered={Boolean(enteredSlides[8])}
            />
          </div>
        </section>

        {/* SLIDE 10: Premiação dos Ganhadores */}
        <section
          id="slide-premiacao"
          aria-label="Slide 10: Premiação dos Ganhadores"
          className="expo-slide expo-slide-ambient-purple flex min-h-dvh w-full flex-col justify-center px-4 py-12 sm:px-8 lg:h-dvh lg:px-14"
        >
          <div className="mx-auto w-full max-w-[1160px]">
            <div className="mb-7 sm:mb-9">
              <h2
                className={`expo-display-heading text-[28px] text-white sm:text-[38px] ${getRevealClass(Boolean(enteredSlides[9]), 0)}`}
              >
                Premiação dos ganhadores
              </h2>
            </div>

            <WinnersPrizesSlide
              logos={{
                blend: publicAsset('assets/aistudio/blend_cfc1748e.png'),
                memise: publicAsset('assets/aistudio/memise_18bad15e.png'),
                beehive: publicAsset('assets/aistudio/beehive_2da22d39.png'),
                retina: publicAsset('assets/aistudio/retina_5bf357d6.png'),
              }}
              gutLogoSrc={publicAsset('assets/aistudio/image_8e5c246b.png')}
              entered={Boolean(enteredSlides[9])}
            />
          </div>
        </section>

        {/* SLIDE 11: Marcas GUT by Globant (Penúltimo) */}
        <section
          id="slide-gut-marcas"
          aria-label="Slide 11: Marcas atendidas pela GUT by Globant"
          className="expo-slide expo-slide-gut-bg flex min-h-dvh w-full items-center justify-center px-4 py-8 sm:px-8 lg:h-dvh lg:px-14"
        >
          <div className="relative z-10 mx-auto flex w-full max-w-[1280px] items-center justify-center">
            <img
              src={publicAsset('assets/aistudio/image_d5c8e584.png')}
              alt="Marcas atendidas pela GUT by Globant"
              draggable={false}
              className={`h-auto max-h-[84dvh] w-full select-none object-contain ${getRevealClass(Boolean(enteredSlides[10]), 0)}`}
            />
          </div>
        </section>

        {/* SLIDE 12: Encerramento */}
        <section
          id="slide-encerramento"
          aria-label="Slide 12: Encerramento Expo PP"
          className="expo-slide expo-slide-cover-bg relative flex min-h-dvh w-full flex-col justify-between px-4 pt-12 pb-5 sm:px-8 lg:h-dvh lg:px-14"
        >
          <div className="z-10 my-auto flex flex-col items-center justify-center gap-8 py-6 text-center sm:gap-10">
            <img
              src={publicAsset('assets/aistudio/image_f7f0da98.png')}
              alt="Logo Expo PP"
              draggable={false}
              className={`h-14 w-auto select-none object-contain drop-shadow-[0_12px_32px_rgba(242,125,38,0.24)] sm:h-20 ${getRevealClass(Boolean(enteredSlides[11]), 0)}`}
            />

            <div
              className={`rounded-[24px] bg-white p-4 shadow-[0_24px_60px_-12px_rgba(242,125,38,0.22)] sm:p-5 ${getRevealClass(Boolean(enteredSlides[11]), 1)}`}
            >
              <img
                src={publicAsset('assets/aistudio/image_2537271d.png')}
                alt="QR Code Expo PP"
                draggable={false}
                className="h-52 w-52 select-none object-contain sm:h-64 sm:w-64 md:h-72 md:w-72"
              />
            </div>
          </div>

          <footer
            className={`z-10 mx-auto w-full max-w-[1160px] border-t border-[#251F35]/70 pt-3.5 ${getRevealClass(Boolean(enteredSlides[11]), 2)}`}
          >
            <div className="flex w-full items-center justify-between gap-4 text-[11px] text-[#9B93B2] sm:text-xs">
              <span>Planejamento e Produção de Eventos</span>
              <span className="shrink-0">© Leo Trevizani</span>
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}
