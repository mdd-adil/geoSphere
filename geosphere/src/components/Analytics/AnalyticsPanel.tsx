import { motion } from 'framer-motion';
import { Users, Network, TrendingUp, AlertTriangle, HeartPulse, ShieldAlert } from 'lucide-react';
import type { AnalyticsSummary, StakeholderNode } from '../../types';
import { colorForType } from '../../utils/colors';

interface AnalyticsPanelProps {
  analytics: AnalyticsSummary;
  allNodes: StakeholderNode[];
  onSelectNode: (id: string) => void;
}

export function AnalyticsPanel({ analytics, allNodes, onSelectNode }: AnalyticsPanelProps) {
  const criticalNodes = allNodes.filter((n) => analytics.criticalStakeholderIds.includes(n.id));

  return (
    <div className="glass-panel p-4 space-y-4">
      <h3 className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-mono">
        Network Analytics
      </h3>

      <div className="grid grid-cols-2 gap-2.5">
        <StatCard icon={Users} label="Stakeholders" value={analytics.totalStakeholders} color="#3fd7ff" />
        <StatCard icon={Network} label="Clusters" value={analytics.clusterCount} color="#a06bff" />
        <StatCard
          icon={HeartPulse}
          label="Avg Health"
          value={`${analytics.averageRelationshipHealth}%`}
          color="#33cc8f"
        />
        <StatCard
          icon={ShieldAlert}
          label="Critical Nodes"
          value={analytics.criticalStakeholderIds.length}
          color="#ff4d6a"
        />
      </div>

      {analytics.mostInfluential && (
        <HighlightRow
          icon={TrendingUp}
          label="Most Influential"
          node={analytics.mostInfluential}
          accent="#e6c14e"
          onClick={() => onSelectNode(analytics.mostInfluential!.id)}
        />
      )}
      {analytics.highestRisk && (
        <HighlightRow
          icon={AlertTriangle}
          label="Highest Risk"
          node={analytics.highestRisk}
          accent="#ff4d6a"
          onClick={() => onSelectNode(analytics.highestRisk!.id)}
        />
      )}

      {criticalNodes.length > 0 && (
        <div>
          <p className="mb-2 text-[10px] font-mono uppercase tracking-wider text-slate-500">
            Critical Stakeholders — Tarjan Articulation Points
          </p>
          <div className="space-y-1.5">
            {criticalNodes.slice(0, 5).map((n) => (
              <button
                key={n.id}
                onClick={() => onSelectNode(n.id)}
                className="flex w-full items-center justify-between rounded-lg border border-signal-rose/25 bg-signal-rose/[0.06] px-2.5 py-1.5 text-left hover:bg-signal-rose/10 focus-ring"
              >
                <span className="flex items-center gap-2 truncate text-xs text-slate-200">
                  <span
                    className="h-1.5 w-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: colorForType(n.type) }}
                  />
                  <span className="truncate">{n.name}</span>
                </span>
                <span className="ml-2 shrink-0 rounded-full border border-signal-rose/40 bg-signal-rose/10 px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-wide text-signal-rose">
                  Critical
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: typeof Users;
  label: string;
  value: string | number;
  color: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"
    >
      <Icon className="h-3.5 w-3.5 mb-2" style={{ color }} strokeWidth={1.75} />
      <div className="text-lg font-display font-semibold tabular text-slate-100">{value}</div>
      <div className="text-[10px] text-slate-500 font-mono">{label}</div>
    </motion.div>
  );
}

function HighlightRow({
  icon: Icon,
  label,
  node,
  accent,
  onClick,
}: {
  icon: typeof TrendingUp;
  label: string;
  node: StakeholderNode;
  accent: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-left hover:bg-white/[0.05] focus-ring"
    >
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
        style={{ backgroundColor: `${accent}22`, color: accent }}
      >
        <Icon className="h-4 w-4" strokeWidth={1.75} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">{label}</div>
        <div className="truncate text-xs text-slate-200">{node.name}</div>
      </div>
    </button>
  );
}
