// ============================================================================
// GeoSphere AI — Core domain types
// ============================================================================

export type StakeholderType =
  | 'Energy Company'
  | 'Government'
  | 'Regulator'
  | 'Bank'
  | 'Supplier'
  | 'NGO'
  | 'Media'
  | 'Competitor'
  | 'Investor'
  | 'Union'
  | 'Customer';

export type Trend = 'up' | 'down' | 'stable';

export type RelationshipType =
  | 'Regulatory'
  | 'Financial'
  | 'Contractual'
  | 'Advocacy'
  | 'Adversarial'
  | 'Strategic'
  | 'Media Coverage'
  | 'Ownership'
  | 'Labor';

export type YearKey = '2022' | '2023' | '2024' | '2025' | '2026';

export const YEARS: YearKey[] = ['2022', '2023', '2024', '2025', '2026'];

/** A single stakeholder node in the intelligence graph. */
export interface StakeholderNode {
  id: string;
  name: string;
  country: string;
  countryCode: string; // ISO-ish 2-letter code, used for flags/badges
  type: StakeholderType;
  industry: string;
  riskScore: number; // 0-100
  influenceScore: number; // 0-100
  relationshipHealth: number; // 0-100
  trend: Trend;
  cluster: number; // assigned after Union-Find resolution; -1 until computed
  description: string;
  lastUpdated: string; // ISO date string
  recentEvents: StakeholderEvent[];
  // simulation runtime fields (mutated by force layout, not persisted to exports)
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface StakeholderEvent {
  id: string;
  label: string;
  date: string;
  impact: 'positive' | 'negative' | 'neutral';
}

/** A directed relationship edge between two stakeholders. */
export interface RelationshipEdge {
  id: string;
  source: string; // node id (raw, pre-D3-simulation binding)
  target: string; // node id
  relationshipType: RelationshipType;
  strength: number; // 0-1, drives edge width
  weight: number; // 1-10, drives BFS propagation cost
  trend: Trend;
  riskImpact: number; // -10..10, how this edge affects connected risk during simulation
  activeFromYear: YearKey;
}

/** D3 mutates edge endpoints into node object references at runtime. */
export interface SimEdge extends Omit<RelationshipEdge, 'source' | 'target'> {
  source: StakeholderNode | string;
  target: StakeholderNode | string;
}

export type AdjacencyList = Map<string, RelationshipEdge[]>;

export interface GraphDataset {
  nodes: StakeholderNode[];
  edges: RelationshipEdge[];
}

export interface ClusterInfo {
  id: number;
  label: string;
  color: string;
  memberIds: string[];
}

export interface FilterState {
  countries: string[];
  types: StakeholderType[];
  clusters: number[];
  minRiskLevel: number; // 0-100, only show nodes with riskScore >= this
  minRelationshipStrength: number; // 0-1
  searchQuery: string;
}

export type SimulationEventKind =
  | 'Government Regulation'
  | 'Sanctions'
  | 'Oil Spill'
  | 'Cyber Attack'
  | 'Election'
  | 'Strike'
  | 'Climate Protest';

export interface SimulationEventDefinition {
  kind: SimulationEventKind;
  icon: string;
  description: string;
  originTypes: StakeholderType[]; // event tends to originate near these node types
  riskDelta: number; // applied at epicenter, decays with BFS distance
  strengthDelta: number; // applied to edges along propagation path
  healthDelta: number;
}

export interface PropagationStep {
  nodeId: string;
  distance: number;
  riskDelta: number;
}

export interface PropagationResult {
  eventKind: SimulationEventKind;
  epicenterId: string;
  steps: PropagationStep[]; // BFS order, for animation playback
  visitedOrder: string[];
}

export interface AnalyticsSummary {
  totalStakeholders: number;
  clusterCount: number;
  mostInfluential: StakeholderNode | null;
  highestRisk: StakeholderNode | null;
  averageRelationshipHealth: number;
  criticalStakeholderIds: string[]; // articulation points
}

export interface CentralityScore {
  nodeId: string;
  degree: number;
  normalizedDegree: number; // degree / (n-1)
}
