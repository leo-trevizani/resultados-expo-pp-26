import { useId, useState } from 'react';
import {
  SKILL_EVOLUTION_PAIRED,
  SKILL_SCALE_MAX,
  SKILL_SCALE_MIN,
  computeSkillScaleX,
  type SkillEvolutionItem,
} from '../data/expoData';

import { getRevealClass } from './SlideReveal';

interface SkillEvolutionChartProps {
  items?: readonly SkillEvolutionItem[];
  entered?: boolean;
}

const SVG_WIDTH = 620;
const PAD_X = 40;
const TRACK_WIDTH = SVG_WIDTH - PAD_X * 2;
const ROW_SVG_HEIGHT = 34;
const ROW_CENTER_Y = ROW_SVG_HEIGHT / 2;

const AXIS_TICKS = [
  { value: 3.5, label: '3,50', major: true },
  { value: 3.75, label: '3,75', major: false },
  { value: 4.0, label: '4,00', major: true },
  { value: 4.25, label: '4,25', major: false },
  { value: 4.5, label: '4,50', major: true },
  { value: 4.75, label: '4,75', major: false },
  { value: 5.0, label: '5,00', major: true },
] as const;

export function SkillEvolutionChart({
  items = SKILL_EVOLUTION_PAIRED,
  entered = true,
}: SkillEvolutionChartProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const gradBaseId = useId().replace(/:/g, '');

  return (
    <div className={`expo-card rounded-[16px] p-4 sm:p-5 ${getRevealClass(entered, 1)}`}>

      {/* Column Headers + Scale Axis (Desktop Aligned) */}
      <div className="mb-1.5 grid grid-cols-1 items-end gap-x-4 lg:grid-cols-[minmax(255px,295px)_1fr_82px]">
        <div className="hidden items-baseline justify-between text-[11px] font-bold uppercase tracking-[0.6px] text-[#9B93B2] lg:flex">
          <span className="font-mono-tech">Competência</span>
        </div>

        <div className="w-full">
          <svg
            viewBox={`0 0 ${SVG_WIDTH} 22`}
            className="block h-auto w-full select-none overflow-visible"
            aria-hidden="true"
          >
            {AXIS_TICKS.map((tick) => {
              const x = computeSkillScaleX(
                tick.value,
                PAD_X,
                TRACK_WIDTH,
                SKILL_SCALE_MIN,
                SKILL_SCALE_MAX,
              );
              return (
                <g key={tick.value}>
                  <line
                    x1={x}
                    y1={17}
                    x2={x}
                    y2={22}
                    stroke={tick.major ? '#4C416D' : '#2E2646'}
                    strokeWidth="1"
                  />
                  <text
                    x={x}
                    y={12}
                    textAnchor="middle"
                    fill={tick.major ? '#C4BBD9' : '#7E7599'}
                    fontSize={tick.major ? '10.5' : '9.5'}
                    fontWeight={tick.major ? '700' : '500'}
                    fontFamily="JetBrains Mono, ui-monospace, monospace"
                  >
                    {tick.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="hidden text-right font-mono-tech text-[11px] font-bold uppercase tracking-[0.6px] text-[#9B93B2] lg:block">
          Δ Pareado
        </div>
      </div>

      {/* Dumbbell Rows */}
      <ol
        aria-label="Evolução pareada de segurança dos alunos em 8 competências na escala de 1 a 5"
        className="divide-y divide-[#251F35]/60"
      >
        {items.map((item, index) => {
          const isTopGain = item.deltaPaired >= 0.2;
          const isHovered = hoveredId === item.id;
          const isDimmed = hoveredId !== null && !isHovered;

          const xPre = computeSkillScaleX(item.prePaired, PAD_X, TRACK_WIDTH);
          const xPost = computeSkillScaleX(item.postPaired, PAD_X, TRACK_WIDTH);
          const shaftStart = xPre + 5.5;
          const arrowTipX = xPost - 7;
          const gradId = `${gradBaseId}-grad-${item.id}`;

          return (
            <li
              key={item.id}
              tabIndex={0}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(item.id)}
              onBlur={() => setHoveredId(null)}
              className={`grid grid-cols-1 items-center gap-x-4 gap-y-1 rounded-[10px] px-2 py-1.5 transition-opacity duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F27D26] lg:grid-cols-[minmax(255px,295px)_1fr_82px] ${getRevealClass(entered, Math.min(7, index + 1))} ${
                isHovered ? 'bg-[#221E30]/60' : ''
              } ${isDimmed ? 'opacity-40' : 'opacity-100'}`}
            >
              {/* Competency Label + Mobile Delta */}
              <div className="flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-baseline gap-2.5 min-w-0">
                  <span
                    className={`font-mono-tech w-5 shrink-0 text-[11px] tabular-nums ${
                      isTopGain
                        ? 'font-bold text-[#F27D26]'
                        : 'text-[#837A9E]'
                    }`}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-bold leading-[1.25] text-white sm:text-[14px]">
                      {item.skill}
                    </p>
                    <p className="truncate text-[11px] leading-[1.3] text-[#9B93B2]">
                      {item.context}
                    </p>
                  </div>
                </div>

                <span
                  className={`font-mono-tech shrink-0 text-[14px] font-bold tabular-nums lg:hidden ${
                    isTopGain ? 'text-[#F27D26]' : 'text-[#D4CEE3]'
                  }`}
                >
                  {item.deltaDisplay}
                </span>
              </div>

              {/* SVG Dumbbell Range + Directional Arrow */}
              <div className="w-full">
                <svg
                  viewBox={`0 0 ${SVG_WIDTH} ${ROW_SVG_HEIGHT}`}
                  role="img"
                  aria-label={`${item.skill}: média pré ${item.preDisplay}, média pós ${item.postDisplay}, variação ${item.deltaDisplay}`}
                  className="block h-auto w-full select-none overflow-visible"
                >
                  <defs>
                    <linearGradient
                      id={gradId}
                      gradientUnits="userSpaceOnUse"
                      x1={shaftStart}
                      y1={0}
                      x2={arrowTipX}
                      y2={0}
                    >
                      <stop
                        offset="0%"
                        stopColor={isTopGain ? '#7C3AED' : '#8B75C9'}
                      />
                      <stop
                        offset="100%"
                        stopColor={isTopGain ? '#F27D26' : '#FF9E57'}
                      />
                    </linearGradient>
                  </defs>

                  {/* Vertical Gridlines */}
                  {AXIS_TICKS.map((tick) => {
                    const gx = computeSkillScaleX(tick.value, PAD_X, TRACK_WIDTH);
                    return (
                      <line
                        key={tick.value}
                        x1={gx}
                        y1={0}
                        x2={gx}
                        y2={ROW_SVG_HEIGHT}
                        stroke={tick.major ? '#2B2342' : '#1E1830'}
                        strokeWidth="1"
                        strokeDasharray={tick.major ? undefined : '2 3'}
                      />
                    );
                  })}

                  {/* Full Track Baseline */}
                  <line
                    x1={PAD_X}
                    y1={ROW_CENTER_Y}
                    x2={SVG_WIDTH - PAD_X}
                    y2={ROW_CENTER_Y}
                    stroke="#251F35"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />

                  {/* Connecting Evolution Shaft */}
                  <rect
                    x={shaftStart}
                    y={ROW_CENTER_Y - (isTopGain ? 2.25 : 1.75)}
                    width={Math.max(4, arrowTipX - 4 - shaftStart)}
                    height={isTopGain ? 4.5 : 3.5}
                    rx={2}
                    fill={`url(#${gradId})`}
                  />

                  {/* Arrowhead pointing from Pré to Pós */}
                  <polygon
                    points={`${arrowTipX - 6},${ROW_CENTER_Y - (isTopGain ? 5 : 4.2)} ${arrowTipX + 1.5},${ROW_CENTER_Y} ${arrowTipX - 6},${ROW_CENTER_Y + (isTopGain ? 5 : 4.2)}`}
                    fill={isTopGain ? '#F27D26' : '#FF9E57'}
                  />

                  {/* Pré Label + Marker */}
                  <text
                    x={xPre - 11}
                    y={ROW_CENTER_Y + 3.5}
                    textAnchor="end"
                    fill="#B8B0CC"
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="JetBrains Mono, ui-monospace, monospace"
                  >
                    {item.preDisplay}
                  </text>
                  <circle
                    cx={xPre}
                    cy={ROW_CENTER_Y}
                    r={isHovered ? 6 : 5}
                    fill="#161126"
                    stroke="#A78BFA"
                    strokeWidth="2.5"
                  />

                  {/* Pós Marker + Label */}
                  <circle
                    cx={xPost}
                    cy={ROW_CENTER_Y}
                    r={isHovered ? 7.5 : isTopGain ? 6.5 : 5.8}
                    fill={isTopGain ? '#F27D26' : '#FF9E57'}
                    stroke="#0F0A1F"
                    strokeWidth="2"
                  />
                  <text
                    x={xPost + 12}
                    y={ROW_CENTER_Y + 4}
                    textAnchor="start"
                    fill="#FFFFFF"
                    fontSize="11.5"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, ui-monospace, monospace"
                  >
                    {item.postDisplay}
                  </text>
                </svg>
              </div>

              {/* Paired Delta Column (Desktop) */}
              <div className="hidden text-right lg:block">
                <span
                  className={`font-mono-tech text-[15px] font-bold tabular-nums ${
                    isTopGain ? 'text-[#F27D26]' : 'text-[#D4CEE3]'
                  }`}
                >
                  {item.deltaDisplay}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
