import type { AdjacencyList } from '../types';

/**
 * Depth-First Search (iterative, explicit stack to avoid call-stack limits
 * on larger graphs) from a single source node.
 *
 * Time complexity: O(V + E).
 */
export function dfs(adjacency: AdjacencyList, sourceId: string): string[] {
  const visited = new Set<string>();
  const order: string[] = [];
  const stack: string[] = [sourceId];

  while (stack.length > 0) {
    const current = stack.pop()!;
    if (visited.has(current)) continue;
    visited.add(current);
    order.push(current);

    const neighbors = adjacency.get(current) ?? [];
    // push in reverse so traversal order matches a natural recursive DFS
    for (let i = neighbors.length - 1; i >= 0; i--) {
      const neighborId = neighbors[i].target;
      if (!visited.has(neighborId)) stack.push(neighborId);
    }
  }

  return order;
}

/** Returns every connected component in the graph, using repeated DFS. */
export function findConnectedComponents(adjacency: AdjacencyList, allNodeIds: string[]): string[][] {
  const visited = new Set<string>();
  const components: string[][] = [];

  for (const id of allNodeIds) {
    if (visited.has(id)) continue;
    const component = dfs(adjacency, id);
    component.forEach((n) => visited.add(n));
    components.push(component);
  }

  return components;
}

/** True if `targetId` is reachable from `sourceId` via any path. */
export function isReachable(adjacency: AdjacencyList, sourceId: string, targetId: string): boolean {
  return dfs(adjacency, sourceId).includes(targetId);
}
