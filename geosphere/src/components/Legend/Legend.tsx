import { motion } from 'framer-motion';
import { TYPE_COLORS } from '../../utils/colors';
import type { StakeholderType } from '../../types';

interface LegendProps {
  activeTypes: StakeholderType[];
  onToggleType: (type: StakeholderType) => void;
}

export function Legend({ activeTypes, onToggleType }: LegendProps) {
  const entries = Object.entries(TYPE_COLORS) as [StakeholderType, string][];

  return (
    <div className="glass-panel p-4">
      <h3 className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-mono mb-3">
        Legend — Node Type
      </h3>
      <div className="grid grid-cols-1 gap-1.5">
        {entries.map(([type, color]) => {
          const isActive = activeTypes.length === 0 || activeTypes.includes(type);
          return (
            <motion.button
              key={type}
              onClick={() => onToggleType(type)}
              whileTap={{ scale: 0.97 }}
              className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors focus-ring ${
                isActive ? 'text-slate-200 bg-white/[0.02]' : 'text-slate-600'
              } hover:bg-white/[0.05]`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{
                  backgroundColor: color,
                  boxShadow: isActive ? `0 0 8px ${color}` : 'none',
                  opacity: isActive ? 1 : 0.35,
                }}
              />
              <span className="truncate">{type}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
