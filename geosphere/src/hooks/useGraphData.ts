import { useMemo, useState, useCallback } from 'react';
import { generateMockDataset } from '../data/mockData';
import { buildAdjacencyList } from '../algorithms/adjacencyList';
import { detectClusters } from '../algorithms/disjointSet';
import { findArticulationPoints } from '../algorithms/articulation';
import { computeDegreeCentrality } from '../algorithms/centrality';
import { propagateEvent } from '../algorithms/bfs';
import type {
  AnalyticsSummary,
  FilterState,
  GraphDataset,
  PropagationResult,
  RelationshipEdge,
  SimulationEventDefinition,
  StakeholderNode,
  YearKey,
} from '../types';

const DEFAULT_FILTERS: FilterState = {
  countries: [],
  types: [],
  clusters: [],
  minRiskLevel: 0,
  minRelationshipStrength: 0,
  searchQuery: '',
};

export const SIMULATION_EVENTS: SimulationEventDefinition[] = [
  { kind: 'Government Regulation', icon: 'Gavel', description: 'New emissions or licensing regulation is issued.', originTypes: ['Regulator', 'Government'], riskDelta: 14, strengthDelta: -0.05, healthDelta: -4 },
  { kind: 'Sanctions', icon: 'Ban', description: 'Financial sanctions imposed on a jurisdiction or entity.', originTypes: ['Government', 'Bank'], riskDelta: 22, strengthDelta: -0.15, healthDelta: -10 },
  { kind: 'Oil Spill', icon: 'Droplets', description: 'Environmental incident at an operating asset.', originTypes: ['Energy Company'], riskDelta: 28, strengthDelta: -0.2, healthDelta: -14 },
  { kind: 'Cyber Attack', icon: 'ShieldAlert', description: 'Cybersecurity breach affecting operational systems.', originTypes: ['Energy Company', 'Supplier'], riskDelta: 20, strengthDelta: -0.1, healthDelta: -8 },
  { kind: 'Election', icon: 'Vote', description: 'National election shifts the governing administration.', originTypes: ['Government'], riskDelta: 12, strengthDelta: -0.03, healthDelta: -2 },
  { kind: 'Strike', icon: 'Users', description: 'Labor action halts operations at one or more sites.', originTypes: ['Union'], riskDelta: 16, strengthDelta: -0.08, healthDelta: -6 },
  { kind: 'Climate Protest', icon: 'Megaphone', description: 'Coordinated advocacy campaign targets operations.', originTypes: ['NGO'], riskDelta: 10, strengthDelta: -0.04, healthDelta: -3 },
];

export function useGraphData() {
  const [baseDataset, setBaseDataset] = useState<GraphDataset>(() => generateMockDataset());
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [selectedYear, setSelectedYear] = useState<YearKey>('2026');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [lastPropagation, setLastPropagation] = useState<PropagationResult | null>(null);
  const [runtimeAdjustments, setRuntimeAdjustments] = useState<Map<string, number>>(new Map());

  // ---- Year-scoped edges: only relationships active by the selected year ----
  const yearScopedEdges = useMemo<RelationshipEdge[]>(() => {
    const yearNum = Number(selectedYear);
    return baseDataset.edges.filter((e) => Number(e.activeFromYear) <= yearNum);
  }, [baseDataset.edges, selectedYear]);

  // ---- Apply any simulated risk adjustments on top of base node scores ----
  const nodesWithRuntimeState = useMemo<StakeholderNode[]>(() => {
    return baseDataset.nodes.map((n) => {
      const adj = runtimeAdjustments.get(n.id) ?? 0;
      return { ...n, riskScore: Math.max(0, Math.min(100, n.riskScore + adj)) };
    });
  }, [baseDataset.nodes, runtimeAdjustments]);

  // ---- Cluster detection (Disjoint Set) recomputed whenever edges change ----
  const clusterMap = useMemo(
    () => detectClusters(nodesWithRuntimeState.map((n) => n.id), yearScopedEdges),
    [nodesWithRuntimeState, yearScopedEdges]
  );

  const clusteredNodes = useMemo<StakeholderNode[]>(
    () => nodesWithRuntimeState.map((n) => ({ ...n, cluster: clusterMap.get(n.id) ?? -1 })),
    [nodesWithRuntimeState, clusterMap]
  );

  // ---- Adjacency list (backbone for BFS / DFS / articulation / centrality) ----
  const adjacency = useMemo(
    () => buildAdjacencyList(clusteredNodes, yearScopedEdges),
    [clusteredNodes, yearScopedEdges]
  );

  const articulationPoints = useMemo(
    () => findArticulationPoints(adjacency, clusteredNodes.map((n) => n.id)),
    [adjacency, clusteredNodes]
  );

  const centralityScores = useMemo(() => computeDegreeCentrality(adjacency), [adjacency]);

  // ---- Filtering ----
  const filteredNodeIds = useMemo(() => {
    const q = filters.searchQuery.trim().toLowerCase();
    const ids = new Set<string>();
    for (const node of clusteredNodes) {
      if (filters.countries.length && !filters.countries.includes(node.country)) continue;
      if (filters.types.length && !filters.types.includes(node.type)) continue;
      if (filters.clusters.length && !filters.clusters.includes(node.cluster)) continue;
      if (node.riskScore < filters.minRiskLevel) continue;
      if (q && !node.name.toLowerCase().includes(q) && !node.country.toLowerCase().includes(q)) continue;
      ids.add(node.id);
    }
    return ids;
  }, [clusteredNodes, filters]);

  const filteredNodes = useMemo(
    () => clusteredNodes.filter((n) => filteredNodeIds.has(n.id)),
    [clusteredNodes, filteredNodeIds]
  );

  const filteredEdges = useMemo(
    () =>
      yearScopedEdges.filter(
        (e) =>
          filteredNodeIds.has(e.source) &&
          filteredNodeIds.has(e.target) &&
          e.strength >= filters.minRelationshipStrength
      ),
    [yearScopedEdges, filteredNodeIds, filters.minRelationshipStrength]
  );

  // ---- Analytics summary ----
  const analytics = useMemo<AnalyticsSummary>(() => {
    const clusterIds = new Set(clusteredNodes.map((n) => n.cluster));
    const mostInfluential = [...clusteredNodes].sort((a, b) => b.influenceScore - a.influenceScore)[0] ?? null;
    const highestRisk = [...clusteredNodes].sort((a, b) => b.riskScore - a.riskScore)[0] ?? null;
    const avgHealth =
      clusteredNodes.reduce((sum, n) => sum + n.relationshipHealth, 0) / (clusteredNodes.length || 1);

    return {
      totalStakeholders: clusteredNodes.length,
      clusterCount: clusterIds.size,
      mostInfluential,
      highestRisk,
      averageRelationshipHealth: Math.round(avgHealth),
      criticalStakeholderIds: [...articulationPoints],
    };
  }, [clusteredNodes, articulationPoints]);

  // ---- Event simulator: BFS propagation from an origin node ----
  const runSimulationEvent = useCallback(
    (definition: SimulationEventDefinition, epicenterId: string) => {
      const result = propagateEvent(adjacency, epicenterId, definition.kind, definition.riskDelta);
      setLastPropagation(result);
      setRuntimeAdjustments((prev) => {
        const next = new Map(prev);
        for (const step of result.steps) {
          next.set(step.nodeId, (next.get(step.nodeId) ?? 0) + step.riskDelta);
        }
        return next;
      });
      return result;
    },
    [adjacency]
  );

  const resetSimulation = useCallback(() => {
    setRuntimeAdjustments(new Map());
    setLastPropagation(null);
  }, []);

  const resetGraph = useCallback(() => {
    setBaseDataset(generateMockDataset());
    setRuntimeAdjustments(new Map());
    setLastPropagation(null);
    setFilters(DEFAULT_FILTERS);
    setSelectedNodeId(null);
  }, []);

  const importDataset = useCallback((dataset: GraphDataset) => {
    setBaseDataset(dataset);
    setRuntimeAdjustments(new Map());
    setLastPropagation(null);
    setSelectedNodeId(null);
  }, []);

  const selectedNode = useMemo(
    () => clusteredNodes.find((n) => n.id === selectedNodeId) ?? null,
    [clusteredNodes, selectedNodeId]
  );

  const connectedStakeholders = useMemo(() => {
    if (!selectedNodeId) return [];
    const edges = adjacency.get(selectedNodeId) ?? [];
    return edges
      .map((e) => clusteredNodes.find((n) => n.id === e.target))
      .filter((n): n is StakeholderNode => Boolean(n));
  }, [selectedNodeId, adjacency, clusteredNodes]);

  return {
    allNodes: clusteredNodes,
    nodes: filteredNodes,
    edges: filteredEdges,
    fullDataset: { nodes: clusteredNodes, edges: yearScopedEdges },
    adjacency,
    articulationPoints,
    centralityScores,
    analytics,
    filters,
    setFilters,
    selectedYear,
    setSelectedYear,
    selectedNodeId,
    setSelectedNodeId,
    selectedNode,
    connectedStakeholders,
    runSimulationEvent,
    lastPropagation,
    resetSimulation,
    resetGraph,
    importDataset,
    clusterMap,
  };
}

export type UseGraphDataReturn = ReturnType<typeof useGraphData>;
