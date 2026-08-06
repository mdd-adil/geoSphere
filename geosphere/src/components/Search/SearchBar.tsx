import { useMemo, useState } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { StakeholderNode } from '../../types';
import { colorForType } from '../../utils/colors';

interface SearchBarProps {
  nodes: StakeholderNode[];
  query: string;
  onQueryChange: (query: string) => void;
  onSelect: (nodeId: string) => void;
}

export function SearchBar({ nodes, query, onQueryChange, onSelect }: SearchBarProps) {
  const [focused, setFocused] = useState(false);

  const matches = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return nodes
      .filter((n) => n.name.toLowerCase().includes(q) || n.country.toLowerCase().includes(q))
      .slice(0, 6);
  }, [nodes, query]);

  return (
    <div className="relative w-full">
      <div className="glass flex items-center gap-2 rounded-xl px-3 py-2.5">
        <Search className="h-4 w-4 text-slate-500 shrink-0" strokeWidth={1.75} />
        <input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          placeholder="Search stakeholders or countries…"
          className="w-full bg-transparent text-sm text-slate-200 placeholder:text-slate-600 outline-none"
        />
        {query && (
          <button
            onClick={() => onQueryChange('')}
            className="text-slate-600 hover:text-slate-300 focus-ring rounded"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {focused && matches.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="glass-panel absolute z-30 mt-2 w-full overflow-hidden p-1.5"
          >
            {matches.map((n) => (
              <button
                key={n.id}
                onMouseDown={() => onSelect(n.id)}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-white/[0.06] focus-ring"
              >
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: colorForType(n.type), boxShadow: `0 0 6px ${colorForType(n.type)}` }}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs text-slate-200">{n.name}</div>
                  <div className="truncate text-[10px] text-slate-500 font-mono">
                    {n.type} · {n.country}
                  </div>
                </div>
                <ArrowRight className="h-3 w-3 text-slate-600 shrink-0" />
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
