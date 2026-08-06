import type { AdjacencyList, CentralityScore } from '../types';

/**
 * Degree centrality: how many direct relationships each stakeholder holds.
 * Normalized against (n-1) so scores are comparable across differently
 * sized graphs/filtered subsets — 1.0 means "connected to everyone else".
 *
 * Time complexity: O(V + E).
 */
export function computeDegreeCentrality(adjacency: AdjacencyList): CentralityScore[] {
  const n = adjacency.size;
  const scores: CentralityScore[] = [];

  for (const [nodeId, edges] of adjacency.entries()) {
    const degree = edges.length;
    scores.push({
      nodeId,
      degree,
      normalizedDegree: n > 1 ? degree / (n - 1) : 0,
    });
  }

  return scores.sort((a, b) => b.degree - a.degree);
}

/** Convenience lookup: nodeId -> centrality score. */
export function centralityMap(scores: CentralityScore[]): Map<string, CentralityScore> {
  return new Map(scores.map((s) => [s.nodeId, s]));
}
