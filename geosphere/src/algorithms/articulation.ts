import type { AdjacencyList } from '../types';

/**
 * Tarjan's Articulation Point (cut-vertex) algorithm.
 *
 * A stakeholder is a "Critical Stakeholder" if removing it would split the
 * relationship graph into disconnected pieces — e.g. the single regulator
 * that bridges the Government cluster to the Energy cluster. Losing that
 * relationship would sever the whole network's connectivity, which is a
 * genuinely useful signal for a relationship-intelligence platform.
 *
 * Classic DFS-based algorithm using discovery time & low-link values.
 * Time complexity: O(V + E).
 */
export function findArticulationPoints(adjacency: AdjacencyList, allNodeIds: string[]): Set<string> {
  const discovery = new Map<string, number>();
  const low = new Map<string, number>();
  const visited = new Set<string>();
  const articulationPoints = new Set<string>();
  let timer = 0;

  function dfsVisit(u: string, parent: string | null) {
    visited.add(u);
    discovery.set(u, timer);
    low.set(u, timer);
    timer++;

    let childCount = 0;
    const neighbors = adjacency.get(u) ?? [];

    for (const edge of neighbors) {
      const v = edge.target;
      if (v === parent) continue; // don't walk straight back along the edge we arrived on

      if (visited.has(v)) {
        // back edge — update low-link with the ancestor's discovery time
        low.set(u, Math.min(low.get(u)!, discovery.get(v)!));
      } else {
        childCount++;
        dfsVisit(v, u);
        low.set(u, Math.min(low.get(u)!, low.get(v)!));

        const isRoot = parent === null;
        if (!isRoot && low.get(v)! >= discovery.get(u)!) {
          articulationPoints.add(u);
        }
        if (isRoot && childCount > 1) {
          // root of a DFS tree is a cut vertex iff it has 2+ independent children
          articulationPoints.add(u);
        }
      }
    }
  }

  for (const id of allNodeIds) {
    if (!visited.has(id)) {
      dfsVisit(id, null);
    }
  }

  return articulationPoints;
}
