import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Gavel, Ban, Droplets, ShieldAlert, Vote, Users, Megaphone, Zap, RotateCw,
} from 'lucide-react';
import type { SimulationEventDefinition, StakeholderNode } from '../../types';

const ICONS: Record<string, typeof Gavel> = {
  Gavel, Ban, Droplets, ShieldAlert, Vote, Users, Megaphone,
};

interface EventSimulatorProps {
  events: SimulationEventDefinition[];
  nodes: StakeholderNode[];
  onTrigger: (definition: SimulationEventDefinition, epicenterId: string) => void;
  onResetSimulation: () => void;
  lastEventKind: string | null;
  affectedCount: number;
}

export function EventSimulator({
  events,
  nodes,
  onTrigger,
  onResetSimulation,
  lastEventKind,
  affectedCount,
}: EventSimulatorProps) {
  const [pendingEvent, setPendingEvent] = useState<SimulationEventDefinition | null>(null);

  const epicenterCandidates = (definition: SimulationEventDefinition) =>
    nodes.filter((n) => definition.originTypes.includes(n.type));

  const handleClick = (definition: SimulationEventDefinition) => {
    const candidates = epicenterCandidates(definition);
    if (candidates.length === 0) return;
    // pick the highest-influence matching stakeholder as the epicenter
    const epicenter = [...candidates].sort((a, b) => b.influenceScore - a.influenceScore)[0];
    setPendingEvent(definition);
    onTrigger(definition, epicenter.id);
    setTimeout(() => setPendingEvent(null), 900);
  };

  return (
    <div className="glass-panel p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-slate-400 font-mono">
          <Zap className="h-3.5 w-3.5 text-signal-amber" /> Event Simulator
        </h3>
        <button
          onClick={onResetSimulation}
          className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-signal-cyan focus-ring rounded"
        >
          <RotateCw className="h-3 w-3" /> Reset
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {events.map((event) => {
          const Icon = ICONS[event.icon] ?? Zap;
          const isPending = pendingEvent?.kind === event.kind;
          return (
            <motion.button
              key={event.kind}
              onClick={() => handleClick(event)}
              whileTap={{ scale: 0.96 }}
              whileHover={{ y: -1 }}
              title={event.description}
              className={`flex flex-col items-start gap-1.5 rounded-xl border p-2.5 text-left transition-colors focus-ring ${
                isPending
                  ? 'border-signal-amber/50 bg-signal-amber/10'
                  : 'border-white/[0.06] bg-white/[0.02] hover:border-signal-amber/30'
              }`}
            >
              <Icon
                className={`h-4 w-4 ${isPending ? 'text-signal-amber' : 'text-slate-400'}`}
                strokeWidth={1.75}
              />
              <span className="text-[10.5px] leading-tight text-slate-300">{event.kind}</span>
            </motion.button>
          );
        })}
      </div>

      {lastEventKind && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-lg border border-signal-amber/25 bg-signal-amber/[0.06] px-3 py-2 text-[11px] text-slate-300"
        >
          <span className="text-signal-amber font-medium">{lastEventKind}</span> propagated via BFS to{' '}
          <span className="tabular text-slate-100">{affectedCount}</span> connected stakeholders.
        </motion.div>
      )}
    </div>
  );
}
