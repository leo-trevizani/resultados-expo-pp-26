import { EVENT_TIMELINE_MILESTONES } from '../data/expoData';

export function EventTimeline() {
  return (
    <div
      className="expo-card rounded-[16px] p-4 sm:p-5"
      aria-label="Linha do tempo cronológica dos principais marcos do evento"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.6px] text-[#F27D26]">
          Linha do tempo da noite
        </p>
        <span className="font-mono-tech text-[11px] tabular-nums text-[#C4BBD9]">
          18h26 — 21h29
        </span>
      </div>

      {/* Desktop 3-column aligned track + event nodes */}
      <div className="relative hidden md:block">
        <div
          className="pointer-events-none absolute left-[16.67%] right-[16.67%] top-[18px] h-1.5 rounded-[8px] bg-[#251F35]"
          aria-hidden="true"
        >
          <div className="expo-gradient-accent h-full w-full rounded-[8px]" />
        </div>

        <ol className="relative grid grid-cols-3 gap-3">
          {EVENT_TIMELINE_MILESTONES.map((milestone) => (
            <li
              key={milestone.id}
              className="flex min-w-0 flex-col items-center px-2 pb-2 pt-2 text-center"
            >
              <span
                aria-hidden="true"
                className="relative z-10 mb-3 inline-flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#0F0A1F] bg-[#F27D26]"
              />
              <span className="font-mono-tech text-[11px] font-bold tabular-nums tracking-[0.6px] text-[#F27D26]">
                {milestone.timeLabel}
              </span>
              <span className="mt-0.5 text-[13px] font-bold leading-[1.35] text-white">
                {milestone.title}
              </span>
              <span className="mt-0.5 text-[11px] leading-[1.35] text-[#9B93B2]">
                {milestone.detail}
              </span>
            </li>
          ))}
        </ol>
      </div>

      {/* Mobile vertical chronological list */}
      <ol className="space-y-2 md:hidden">
        {EVENT_TIMELINE_MILESTONES.map((milestone) => (
          <li
            key={milestone.id}
            className="flex w-full items-start gap-3 rounded-[8px] border border-[#251F35] p-2.5 text-left"
          >
            <span className="font-mono-tech shrink-0 pt-0.5 text-[12px] font-bold tabular-nums text-[#F27D26]">
              {milestone.timeLabel}
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-bold leading-[1.35] text-white">
                {milestone.title}
              </p>
              <p className="text-[12px] leading-[1.35] text-[#9B93B2]">
                {milestone.detail}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
