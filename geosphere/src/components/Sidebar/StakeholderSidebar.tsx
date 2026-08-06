import { AnimatePresence, motion } from 'framer-motion';
import {
  X, MapPin, TrendingUp, TrendingDown, Minus, ShieldAlert, Gauge, Network, Clock,
} from 'lucide-react';
import type { StakeholderNode } from '../../types';
import { colorForHealth, colorForRisk, colorForType } from '../../utils/colors';

interface StakeholderSidebarProps {
  node: StakeholderNode | null;
  connected: StakeholderNode[];
  isCritical: boolean;
  onClose: () => void;
  onSelectConnected: (id: string) => void;
}

export function StakeholderSidebar({ node, connected, isCritical, onClose, onSelectConnected }: StakeholderSidebarProps) {
  return (
    <AnimatePresence>
      {node && (
        <motion.aside
          initial={{ x: 40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 40, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 32 }}
          className="glass-panel absolute right-4 top-4 bottom-4 z-20 w-[340px] overflow-y-auto p-5"
        >
          <button
            onClick={onClose}
            className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-white/10 hover:text-slate-200 focus-ring"
            aria-label="Close panel"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Photo placeholder + identity */}
          <div className="flex flex-col items-center text-center pt-2">
            <div
              className="flex h-16 w-16 items-center justify-center rounded-2xl text-lg font-display font-semibold"
              style={{
                backgroundColor: `${colorForType(node.type)}22`,
                color: colorForType(node.type),
                boxShadow: `0 0 24px -6px ${colorForType(node.type)}`,
              }}
            >
              {node.name
                .split(' ')
                .slice(0, 2)
                .map((w) => w[0])
                .join('')}
            </div>
            <h2 className="mt-3 font-display text-base font-semibold text-slate-100">{node.name}</h2>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="h-3 w-3" /> {node.country}
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <span
                className="rounded-full px-2 py-0.5 text-[10px] font-mono uppercase tracking-wide"
                style={{ backgroundColor: `${colorForType(node.type)}1a`, color: colorForType(node.type) }}
              >
                {node.type}
              </span>
              {isCritical && (
                <span className="flex items-center gap-1 rounded-full border border-signal-rose/40 bg-signal-rose/10 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wide text-signal-rose">
                  <ShieldAlert className="h-2.5 w-2.5" /> Critical Stakeholder
                </span>
              )}
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-400">{node.description}</p>

          {/* Score gauges */}
          <div className="mt-5 space-y-3">
            <ScoreBar label="Relationship Health" value={node.relationshipHealth} color={colorForHealth(node.relationshipHealth)} trend={node.trend} />
            <ScoreBar label="Risk Score" value={node.riskScore} color={colorForRisk(node.riskScore)} />
            <ScoreBar label="Influence Score" value={node.influenceScore} color="#e6c14e" />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 text-[11px]">
            <InfoTile icon={Network} label="Cluster" value={`#${node.cluster + 1}`} />
            <InfoTile icon={Gauge} label="Industry" value={node.industry} />
          </div>

          {/* Connected stakeholders */}
          <div className="mt-5">
            <p className="mb-2 text-[10px] font-mono uppercase tracking-wider text-slate-500">
              Connected Stakeholders ({connected.length})
            </p>
            <div className="space-y-1.5">
              {connected.map((c) => (
                <button
                  key={c.id}
                  onClick={() => onSelectConnected(c.id)}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-white/[0.05] focus-ring"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: colorForType(c.type) }}
                  />
                  <span className="truncate text-xs text-slate-300">{c.name}</span>
                </button>
              ))}
              {connected.length === 0 && (
                <p className="text-xs text-slate-600 italic">No active relationships this year.</p>
              )}
            </div>
          </div>

          {/* Timeline of recent events */}
          <div className="mt-5">
            <p className="mb-2 flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-slate-500">
              <Clock className="h-3 w-3" /> Recent Events
            </p>
            <ol className="relative ml-1.5 space-y-3 border-l border-white/[0.08] pl-4">
              {node.recentEvents.map((event) => (
                <li key={event.id} className="relative">
                  <span
                    className="absolute -left-[21px] top-1 h-2 w-2 rounded-full"
                    style={{
                      backgroundColor:
                        event.impact === 'positive' ? '#9fef5f' : event.impact === 'negative' ? '#ff4d6a' : '#334154',
                    }}
                  />
                  <p className="text-xs text-slate-300">{event.label}</p>
                  <p className="text-[10px] font-mono text-slate-600">{event.date}</p>
                </li>
              ))}
            </ol>
          </div>

          <p className="mt-5 text-[10px] font-mono text-slate-700">Last updated {node.lastUpdated}</p>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function ScoreBar({
  label,
  value,
  color,
  trend,
}: {
  label: string;
  value: number;
  color: string;
  trend?: StakeholderNode['trend'];
}) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">{label}</span>
        <span className="flex items-center gap-1 text-xs tabular text-slate-300">
          {value}
          {trend && <TrendIcon className="h-3 w-3" style={{ color }} />}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="h-full rounded-full"
          style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }}
        />
      </div>
    </div>
  );
}

function InfoTile({ icon: Icon, label, value }: { icon: typeof Network; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2.5">
      <Icon className="mb-1 h-3 w-3 text-slate-500" />
      <div className="truncate text-slate-200">{value}</div>
      <div className="text-[9px] font-mono uppercase tracking-wider text-slate-600">{label}</div>
    </div>
  );
}
