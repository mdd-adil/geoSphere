import type { StakeholderType } from '../types';

/** Fixed brand colors per stakeholder type, per the design spec. */
export const TYPE_COLORS: Record<StakeholderType, string> = {
  'Energy Company': '#3fd7ff',
  Government: '#4f8bff',
  Regulator: '#a06bff',
  Bank: '#33cc8f',
  Supplier: '#ff9a3d',
  Competitor: '#ff4d5e',
  NGO: '#2ec4c4',
  Investor: '#e6c14e',
  Media: '#ff6bb3',
  Union: '#7dd3fc',
  Customer: '#c4b5fd',
};

/** Distinct palette cycled through for auto-detected DSU clusters. */
const CLUSTER_PALETTE = [
  '#3fd7ff', '#a06bff', '#33cc8f', '#ff9a3d', '#ff4d5e',
  '#2ec4c4', '#e6c14e', '#ff6bb3', '#7dd3fc', '#9fef5f',
  '#fca5a5', '#93c5fd',
];

export function colorForCluster(clusterId: number): string {
  return CLUSTER_PALETTE[clusterId % CLUSTER_PALETTE.length];
}

export function colorForType(type: StakeholderType): string {
  return TYPE_COLORS[type];
}

/** Risk score (0-100) -> a red/amber/green style scale. */
export function colorForRisk(riskScore: number): string {
  if (riskScore >= 70) return '#ff4d6a';
  if (riskScore >= 40) return '#ffb020';
  return '#9fef5f';
}

export function colorForHealth(health: number): string {
  if (health >= 70) return '#33cc8f';
  if (health >= 40) return '#ffb020';
  return '#ff4d6a';
}

/** Lightens/darkens a hex color by a percentage — used for hover/glow states. */
export function shade(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, Math.max(0, (num >> 16) + amt));
  const G = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt));
  const B = Math.min(255, Math.max(0, (num & 0x0000ff) + amt));
  return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
}
