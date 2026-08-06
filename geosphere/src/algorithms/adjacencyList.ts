import type { AdjacencyList, RelationshipEdge, StakeholderNode } from '../types';

/**
 * Builds an undirected adjacency list representation of the stakeholder graph.
 *
 * Each node id maps to the list of edges incident to it. Because stakeholder
 * relationships are treated as bidirectional for graph-traversal purposes
 * (BFS/DFS/articulation points), every edge is inserted once per endpoint —
 * O(E) insertions total, O(1) amortized per insertion via array push.
 *
 * Time complexity: O(V + E)
 * Space complexity: O(V + E)
 */
export function buildAdjacencyList(
  nodes: StakeholderNode[],
  edges: RelationshipEdge[]
): AdjacencyList {
  const adjacency: AdjacencyList = new Map();

  for (const node of nodes) {
    adjacency.set(node.id, []);
  }

  for (const edge of edges) {
    if (!adjacency.has(edge.source) || !adjacency.has(edge.target)) continue;
    adjacency.get(edge.source)!.push(edge);
    // mirror the edge so traversal from either endpoint sees the relationship
    adjacency.get(edge.target)!.push({
      ...edge,
      source: edge.target,
      target: edge.source,
    });
  }

  return adjacency;
}

/** Returns the neighbor node ids reachable in one hop from `nodeId`. */
export function getNeighborIds(adjacency: AdjacencyList, nodeId: string): string[] {
  const edges = adjacency.get(nodeId);
  if (!edges) return [];
  return edges.map((e) => e.target);
}

/** Looks up the edge connecting two specific nodes, if one exists. */
export function findEdge(
  adjacency: AdjacencyList,
  fromId: string,
  toId: string
): RelationshipEdge | undefined {
  return adjacency.get(fromId)?.find((e) => e.target === toId);
}
