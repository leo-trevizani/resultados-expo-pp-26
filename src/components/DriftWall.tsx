import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';

export interface DriftWallItem {
  image: string;
  title?: string;
  href?: string;
}

export interface DriftWallProps {
  items?: readonly DriftWallItem[];
  columns?: number;
  tileWidth?: number;
  tileHeight?: number;
  gap?: number;
  radius?: number;
  tilt?: number;
  turn?: number;
  roll?: number;
  perspective?: number;
  depth?: number;
  speed?: number;
  direction?: 'up' | 'down';
  variance?: number;
  parallax?: number;
  pauseOnHover?: boolean;
  lift?: number;
  fade?: number;
  dim?: number;
  grayscale?: boolean;
  overlayColor?: string;
  hoverEffect?: boolean;
  fillViewport?: boolean;
  className?: string;
  style?: CSSProperties;
}

function createPlaceholderTile(index: number): string {
  const isOrange = index % 2 === 0;
  const accent = isOrange ? '#F27D26' : '#7C3AED';
  const secondary = isOrange ? '#7C3AED' : '#F27D26';
  const label = String(index + 1).padStart(2, '0');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400" fill="none">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="600" y2="400" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#1E1733"/>
        <stop offset="100%" stop-color="#120D22"/>
      </linearGradient>
      <radialGradient id="g1" cx="25%" cy="25%" r="65%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.34"/>
        <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="g2" cx="85%" cy="85%" r="55%">
        <stop offset="0%" stop-color="${secondary}" stop-opacity="0.26"/>
        <stop offset="100%" stop-color="${secondary}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="600" height="400" fill="url(#bg)"/>
    <rect width="600" height="400" fill="url(#g1)"/>
    <rect width="600" height="400" fill="url(#g2)"/>
    <rect x="18" y="18" width="564" height="364" rx="22" stroke="${accent}" stroke-opacity="0.32" stroke-width="2" stroke-dasharray="8 8"/>
    <circle cx="300" cy="176" r="44" fill="${accent}" fill-opacity="0.14" stroke="${accent}" stroke-opacity="0.55" stroke-width="2"/>
    <rect x="278" y="158" width="44" height="34" rx="6" stroke="#FFFFFF" stroke-opacity="0.88" stroke-width="2.5"/>
    <circle cx="292" cy="171" r="4" fill="#FFFFFF" fill-opacity="0.88"/>
    <path d="M282 188 L294 176 L303 184 L310 178 L318 188" stroke="#FFFFFF" stroke-opacity="0.88" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="300" y="258" text-anchor="middle" fill="#FFFFFF" font-family="system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif" font-size="24" font-weight="700" letter-spacing="1.5">EXPO PP · ${label}</text>
    <text x="300" y="288" text-anchor="middle" fill="#B8B0CC" font-family="ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace" font-size="15" font-weight="600" letter-spacing="2">PLACEHOLDER</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEFAULT_DRIFT_WALL_ITEMS: readonly DriftWallItem[] = Array.from(
  { length: 15 },
  (_, i) => ({
    image: createPlaceholderTile(i),
    title: `Registro ${String(i + 1).padStart(2, '0')}`,
  }),
);

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const columnFactor = (index: number, variance: number) => {
  const pseudo = ((index * 0.6180339887 + 0.35) % 1) * 2 - 1;
  return 1 + variance * pseudo;
};

export default function DriftWall({
  items = DEFAULT_DRIFT_WALL_ITEMS,
  columns = 5,
  tileWidth = 200,
  tileHeight = 132,
  gap = 18,
  radius = 14,
  tilt = 16,
  turn = -14,
  roll = 0,
  perspective = 1200,
  depth = 120,
  speed = 42,
  direction = 'up',
  variance = 0.45,
  parallax = 0.6,
  pauseOnHover = false,
  lift = 64,
  fade = 0.6,
  dim = 0.55,
  grayscale = false,
  overlayColor = '#060010',
  hoverEffect = true,
  fillViewport = false,
  className = '',
  style,
}: DriftWallProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const trackRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);

  const offsetsRef = useRef<number[]>([]);
  const velocitiesRef = useRef<number[]>([]);
  const hoveredColRef = useRef<number>(-1);
  const wallHoveredRef = useRef<boolean>(false);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pointerDampedRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lastTsRef = useRef<number | null>(null);

  const [containerWidth, setContainerWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440,
  );
  const [containerHeight, setContainerHeight] = useState(() =>
    typeof window !== 'undefined' ? window.innerHeight : 600,
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeIdRef = useRef<string | null>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(prefersReducedMotion());
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const effectiveColumns = useMemo(() => {
    if (!fillViewport) return columns;
    const unitW = tileWidth + gap;
    if (unitW <= 0) return columns;
    const turnRad = (turn * Math.PI) / 180;
    const tiltRad = (tilt * Math.PI) / 180;
    const cosT = Math.max(0.25, Math.abs(Math.cos(turnRad)));
    const sinT = Math.abs(Math.sin(turnRad));
    const p = Math.max(200, perspective);
    const d =
      Math.max(0, depth) +
      (containerHeight / 2) * Math.abs(Math.sin(tiltRad)) * 1.3;
    const targetHalf = containerWidth / 2 + 120;
    const denom = 1.18 * Math.max(p * 0.25, cosT * p - targetHalf * sinT);
    const requiredHalfPlane = (targetHalf * (p + d)) / denom;
    const neededCols = Math.ceil((requiredHalfPlane * 2) / unitW);
    return Math.max(columns, neededCols);
  }, [
    fillViewport,
    columns,
    tileWidth,
    gap,
    turn,
    tilt,
    perspective,
    depth,
    containerWidth,
    containerHeight,
  ]);

  const columnItems = useMemo(() => {
    const cols: DriftWallItem[][] = Array.from(
      { length: effectiveColumns },
      () => [],
    );
    items.forEach((item, i) => cols[i % effectiveColumns].push(item));
    const minPerCol = Math.min(items.length, 3);
    return cols.map((col, colIdx) => {
      if (col.length >= minPerCol || items.length === 0) {
        return col.length ? col : items.slice(0, 1);
      }
      const filled = [...col];
      let cursor = (colIdx * 3 + col.length) % items.length;
      while (filled.length < minPerCol) {
        const candidate = items[cursor % items.length];
        if (!filled.includes(candidate)) {
          filled.push(candidate);
        }
        cursor++;
      }
      return filled;
    });
  }, [items, effectiveColumns]);

  const columnMeta = useMemo(() => {
    const unit = tileHeight + gap;
    const heightScale = fillViewport ? 2.4 : 1.6;
    const extraCopies = fillViewport ? 2 : 1;
    return columnItems.map((col) => {
      const copyHeight = Math.max(unit, col.length * unit);
      const copies = Math.max(
        2,
        Math.ceil((containerHeight * heightScale) / copyHeight) + extraCopies,
      );
      return { copyHeight, copies };
    });
  }, [columnItems, tileHeight, gap, containerHeight, fillViewport]);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    setContainerWidth(el.clientWidth || 1440);
    setContainerHeight(el.clientHeight || 600);
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([entry]) => {
      setContainerWidth(entry.contentRect.width || 1440);
      setContainerHeight(entry.contentRect.height || 600);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const baseVelocities = useMemo(() => {
    const dirSign = direction === 'up' ? 1 : -1;
    return columnItems.map((_, c) => {
      const altSign = c % 2 === 0 ? 1 : -1;
      return speed * columnFactor(c, variance) * dirSign * altSign;
    });
  }, [columnItems, speed, direction, variance]);

  useEffect(() => {
    trackRefs.current.length = columnItems.length;
    offsetsRef.current = columnMeta.map(
      (meta, c) => meta.copyHeight * ((c * 0.37) % 1),
    );
    velocitiesRef.current = columnItems.map(() => 0);
  }, [columnMeta, columnItems]);

  const applyPlaneTransform = useCallback(
    (px: number, py: number) => {
      const plane = planeRef.current;
      if (!plane) return;
      plane.style.transform =
        `translate(-50%, -50%) scale(1.18) ` +
        `rotateX(${tilt + py}deg) rotateY(${turn + px}deg) rotateZ(${roll}deg) ` +
        `translateZ(${-depth}px)`;
    },
    [tilt, turn, roll, depth],
  );

  useEffect(() => {
    const animate = (ts: number) => {
      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min(0.05, Math.max(0, ts - lastTsRef.current) / 1000);
      lastTsRef.current = ts;

      const maxTilt = parallax * 8;
      const targetX = pointerRef.current.x * maxTilt;
      const targetY = -pointerRef.current.y * maxTilt;
      const damp = 1 - Math.exp(-dt / 0.12);
      pointerDampedRef.current.x += (targetX - pointerDampedRef.current.x) * damp;
      pointerDampedRef.current.y += (targetY - pointerDampedRef.current.y) * damp;
      applyPlaneTransform(pointerDampedRef.current.x, pointerDampedRef.current.y);

      if (!reduced) {
        for (let c = 0; c < trackRefs.current.length; c++) {
          const meta = columnMeta[c];
          if (!meta) continue;
          const paused = wallHoveredRef.current && pauseOnHover;
          const factor = paused || hoveredColRef.current === c ? 0 : 1;
          const target = baseVelocities[c] * factor;

          const ease = 1 - Math.exp(-dt / (target === 0 ? 0.16 : 0.28));
          velocitiesRef.current[c] += (target - velocitiesRef.current[c]) * ease;
          let next = (offsetsRef.current[c] ?? 0) + velocitiesRef.current[c] * dt;
          next = ((next % meta.copyHeight) + meta.copyHeight) % meta.copyHeight;
          offsetsRef.current[c] = next;

          const el = trackRefs.current[c];
          if (el) el.style.transform = `translate3d(0, ${-next}px, 0)`;
        }
      } else {
        for (let c = 0; c < trackRefs.current.length; c++) {
          const el = trackRefs.current[c];
          const meta = columnMeta[c];
          if (el && meta) {
            el.style.transform = `translate3d(0, ${-(offsetsRef.current[c] ?? 0)}px, 0)`;
          }
        }
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTsRef.current = null;
    };
  }, [
    baseVelocities,
    columnMeta,
    pauseOnHover,
    parallax,
    reduced,
    applyPlaneTransform,
  ]);

  const activate = useCallback(
    (id: string, index: number) => {
      if (!hoverEffect) return;
      activeIdRef.current = id;
      hoveredColRef.current = index;
      setActiveId(id);
    },
    [hoverEffect],
  );

  const release = useCallback(() => {
    activeIdRef.current = null;
    hoveredColRef.current = -1;
    setActiveId(null);
  }, []);

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      if (parallax > 0 && !reduced) {
        pointerRef.current = {
          x: (e.clientX - rect.left) / rect.width - 0.5,
          y: (e.clientY - rect.top) / rect.height - 0.5,
        };
      }
      if (!hoverEffect) return;
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      const tile =
        hit && hit.closest ? hit.closest<HTMLElement>('[data-tile-id]') : null;
      if (!tile) return;
      const id = tile.dataset.tileId ?? null;
      if (!id || id === activeIdRef.current) return;
      activeIdRef.current = id;
      hoveredColRef.current = Number(tile.dataset.col ?? -1);
      setActiveId(id);
    },
    [parallax, reduced, hoverEffect],
  );

  const handlePointerLeaveWall = useCallback(() => {
    wallHoveredRef.current = false;
    pointerRef.current = { x: 0, y: 0 };
    release();
  }, [release]);

  const cssVars = useMemo(
    () =>
      ({
        '--dw-tile-w': `${tileWidth}px`,
        '--dw-tile-h': `${tileHeight}px`,
        '--dw-gap': `${gap}px`,
        '--dw-radius': `${radius}px`,
        '--dw-perspective': `${perspective}px`,
        '--dw-lift': `${lift}px`,
        '--dw-dim': dim,
        '--dw-gray': grayscale ? 1 : 0,
        '--dw-overlay': overlayColor,
        '--dw-edge': `${Math.max(0, (1 - fade) * 100)}%`,
        ...style,
      }) as CSSProperties & Record<string, string | number>,
    [
      tileWidth,
      tileHeight,
      gap,
      radius,
      perspective,
      lift,
      dim,
      grayscale,
      overlayColor,
      fade,
      style,
    ],
  );

  const renderTile = (item: DriftWallItem, id: string, colIndex: number) => {
    const inner = (
      <span className="drift-wall__inner">
        <img
          src={item.image}
          alt={item.title ?? ''}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
        <span className="drift-wall__overlay" aria-hidden="true" />
      </span>
    );
    const commonProps = {
      className: `drift-wall__tile${hoverEffect && activeId === id ? ' is-active' : ''}`,
      'data-tile-id': id,
      'data-col': colIndex,
      onFocus: hoverEffect ? () => activate(id, colIndex) : undefined,
      onBlur: hoverEffect ? release : undefined,
    };
    if (item.href) {
      return (
        <a
          key={id}
          href={item.href}
          target="_blank"
          rel="noreferrer noopener"
          {...commonProps}
        >
          {inner}
        </a>
      );
    }
    if (!hoverEffect) {
      return (
        <div key={id} {...commonProps}>
          {inner}
        </div>
      );
    }
    return (
      <div
        key={id}
        tabIndex={0}
        role="button"
        aria-label={item.title ?? 'tile'}
        {...commonProps}
      >
        {inner}
      </div>
    );
  };

  const rootClass = [
    'drift-wall',
    reduced ? 'drift-wall--reduced' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={containerRef}
      className={rootClass}
      style={cssVars}
      data-no-hover={hoverEffect ? undefined : ''}
      data-no-fade={fade <= 0 ? '' : undefined}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => {
        wallHoveredRef.current = true;
      }}
      onPointerLeave={handlePointerLeaveWall}
      role="group"
      aria-label="Mural em movimento da Expo PP"
    >
      <div ref={planeRef} className="drift-wall__plane">
        {columnItems.map((col, c) => {
          const meta = columnMeta[c];
          const copies = Array.from({ length: meta.copies });
          return (
            <div className="drift-wall__col" key={`col-${c}`}>
              <div
                className="drift-wall__track"
                ref={(el) => {
                  trackRefs.current[c] = el;
                }}
              >
                {copies.map((_, copyIndex) =>
                  col.map((item, itemIndex) =>
                    renderTile(item, `${c}-${copyIndex}-${itemIndex}`, c),
                  ),
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
