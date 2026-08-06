import type { AdjacencyList, PropagationResult, PropagationStep, SimulationEventKind } from '../types';

/**
 * Breadth-First Search from a single source node.
 *
 * Returns the visitation order and hop-distance of every reachable node.
 * Time complexity: O(V + E).
 */
export function bfs(
  adjacency: AdjacencyList,
  sourceId: string
): { order: string[]; distances: Map<string, number> } {
  const visited = new Set<string>([sourceId]);
  const distances = new Map<string, number>([[sourceId, 0]]);
  const order: string[] = [];
  const queue: string[] = [sourceId];

  let head = 0;
  while (head < queue.length) {
    const current = queue[head++];
    order.push(current);

    for (const edge of adjacency.get(current) ?? []) {
      if (!visited.has(edge.target)) {
        visited.add(edge.target);
        distances.set(edge.target, distances.get(current)! + 1);
        queue.push(edge.target);
      }
    }
  }

  return { order, distances };
}

/** Reconstructs the shortest path between two nodes using BFS parent tracking. */
export function bfsShortestPath(
  adjacency: AdjacencyList,
  sourceId: string,
  targetId: string
): string[] | null {
  if (sourceId === targetId) return [sourceId];

  const visited = new Set<string>([sourceId]);
  const parent = new Map<string, string>();
  const queue: string[] = [sourceId];
  let head = 0;

  while (head < queue.length) {
    const current = queue[head++];
    for (const edge of adjacency.get(current) ?? []) {
      if (!visited.has(edge.target)) {
        visited.add(edge.target);
        parent.set(edge.target, current);
        if (edge.target === targetId) {
          // reconstruct path
          const path: string[] = [targetId];
          let node = targetId;
          while (parent.has(node)) {
            node = parent.get(node)!;
            path.push(node);
          }
          return path.reverse();
        }
        queue.push(edge.target);
      }
    }
  }
  return null; // unreachable
}

/**
 * Simulates event propagation outward from an epicenter stakeholder using BFS.
 * Risk impact decays geometrically with hop distance, so nodes many degrees
 * removed from the epicenter feel a much smaller shock — mirroring how
 * geopolitical shocks ripple through a real relationship network.
 */
export function propagateEvent(
  adjacency: AdjacencyList,
  epicenterId: string,
  eventKind: SimulationEventKind,
  baseRiskDelta: number,
  decayFactor = 0.55,
  maxHops = 4
): PropagationResult {
  const { order, distances } = bfs(adjacency, epicenterId);

  const steps: PropagationStep[] = [];
  for (const nodeId of order) {
    const distance = distances.get(nodeId)!;
    if (distance > maxHops) continue;
    const riskDelta = baseRiskDelta * Math.pow(decayFactor, distance);
    steps.push({ nodeId, distance, riskDelta });
  }

  return {
    eventKind,
    epicenterId,
    steps,
    visitedOrder: steps.map((s) => s.nodeId),
  };
}
