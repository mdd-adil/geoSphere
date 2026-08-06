import { SlidersHorizontal, X } from 'lucide-react';
import type { FilterState, StakeholderType } from '../../types';
import { NODE_TYPES } from '../../data/mockData';

interface FilterPanelProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  availableCountries: string[];
  availableClusters: number[];
}

export function FilterPanel({ filters, onChange, availableCountries, availableClusters }: FilterPanelProps) {
  const toggleArrayValue = <T,>(arr: T[], value: T): T[] =>
    arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];

  const hasActiveFilters =
    filters.countries.length > 0 ||
    filters.types.length > 0 ||
    filters.clusters.length > 0 ||
    filters.minRiskLevel > 0 ||
    filters.minRelationshipStrength > 0;

  return (
    <div className="glass-panel p-4 space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-slate-400 font-mono">
          <SlidersHorizontal className="h-3.5 w-3.5" /> Filters
        </h3>
        {hasActiveFilters && (
          <button
            onClick={() =>
              onChange({ ...filters, countries: [], types: [], clusters: [], minRiskLevel: 0, minRelationshipStrength: 0 })
            }
            className="flex items-center gap-1 text-[10px] text-signal-rose hover:text-signal-rose/80 focus-ring rounded"
          >
            <X className="h-3 w-3" /> Clear
          </button>
        )}
      </div>

      <FilterSection title="Stakeholder Type">
        <div className="flex flex-wrap gap-1.5">
          {NODE_TYPES.map((type) => (
            <Chip
              key={type}
              label={type}
              active={filters.types.includes(type)}
              onClick={() => onChange({ ...filters, types: toggleArrayValue(filters.types, type) })}
            />
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Country">
        <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto pr-1">
          {availableCountries.map((country) => (
            <Chip
              key={country}
              label={country}
              active={filters.countries.includes(country)}
              onClick={() => onChange({ ...filters, countries: toggleArrayValue(filters.countries, country) })}
            />
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Cluster">
        <div className="flex flex-wrap gap-1.5">
          {availableClusters.map((clusterId) => (
            <Chip
              key={clusterId}
              label={`Cluster ${clusterId + 1}`}
              active={filters.clusters.includes(clusterId)}
              onClick={() => onChange({ ...filters, clusters: toggleArrayValue(filters.clusters, clusterId) })}
            />
          ))}
        </div>
      </FilterSection>

      <FilterSection title={`Minimum Risk Level — ${filters.minRiskLevel}`}>
        <input
          type="range"
          min={0}
          max={100}
          value={filters.minRiskLevel}
          onChange={(e) => onChange({ ...filters, minRiskLevel: Number(e.target.value) })}
          className="w-full accent-signal-rose"
        />
      </FilterSection>

      <FilterSection title={`Minimum Relationship Strength — ${filters.minRelationshipStrength.toFixed(2)}`}>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={filters.minRelationshipStrength}
          onChange={(e) => onChange({ ...filters, minRelationshipStrength: Number(e.target.value) })}
          className="w-full accent-signal-cyan"
        />
      </FilterSection>
    </div>
  );
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-[10px] font-mono uppercase tracking-wider text-slate-500">{title}</p>
      {children}
    </div>
  );
}

function Chip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-2.5 py-1 text-[10.5px] transition-colors focus-ring ${
        active
          ? 'border-signal-cyan/50 bg-signal-cyan/10 text-signal-cyan'
          : 'border-white/10 text-slate-400 hover:border-white/25 hover:text-slate-200'
      }`}
    >
      {label}
    </button>
  );
}

export type { StakeholderType };
