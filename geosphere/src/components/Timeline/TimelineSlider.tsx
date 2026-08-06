import { motion } from 'framer-motion';
import { CalendarClock } from 'lucide-react';
import { YEARS, type YearKey } from '../../types';

interface TimelineSliderProps {
  selectedYear: YearKey;
  onChange: (year: YearKey) => void;
}

export function TimelineSlider({ selectedYear, onChange }: TimelineSliderProps) {
  const index = YEARS.indexOf(selectedYear);

  return (
    <div className="glass-panel px-5 py-3.5">
      <div className="flex items-center gap-2 mb-3">
        <CalendarClock className="h-3.5 w-3.5 text-signal-cyan" />
        <span className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-mono">
          Relationship Timeline
        </span>
      </div>

      <div className="relative">
        <div className="absolute left-0 right-0 top-1/2 h-[2px] -translate-y-1/2 bg-void-700 rounded-full" />
        <motion.div
          className="absolute left-0 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-signal-cyan"
          animate={{ width: `${(index / (YEARS.length - 1)) * 100}%` }}
          transition={{ type: 'spring', stiffness: 200, damping: 26 }}
        />
        <div className="relative flex justify-between">
          {YEARS.map((year) => {
            const active = year === selectedYear;
            return (
              <button
                key={year}
                onClick={() => onChange(year)}
                className="group flex flex-col items-center gap-2 focus-ring rounded"
              >
                <motion.span
                  animate={{
                    scale: active ? 1.35 : 1,
                    backgroundColor: active ? '#3fd7ff' : '#243040',
                  }}
                  className="h-3 w-3 rounded-full border-2 border-void-950 shadow-[0_0_0_2px_rgba(255,255,255,0.05)]"
                  style={active ? { boxShadow: '0 0 12px #3fd7ff' } : undefined}
                />
                <span
                  className={`text-xs font-mono tabular transition-colors ${
                    active ? 'text-signal-cyan' : 'text-slate-600 group-hover:text-slate-400'
                  }`}
                >
                  {year}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
