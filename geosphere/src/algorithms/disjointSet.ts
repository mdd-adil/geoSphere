/**
 * Disjoint Set Union (Union-Find) with union by rank and path compression.
 *
 * Used to automatically detect stakeholder "communities" — groups of nodes
 * that are transitively connected by relationships (e.g. every regulator,
 * ministry, and energy agency that is linked, directly or indirectly, ends
 * up in the same cluster).
 *
 * With both optimizations, amortized time per operation is O(α(n)),
 * where α is the inverse Ackermann function — effectively constant.
 */
export class DisjointSet {
  private parent: Map<string, string> = new Map();
  private rank: Map<string, number> = new Map();

  constructor(ids: string[]) {
    for (const id of ids) {
      this.parent.set(id, id);
      this.rank.set(id, 0);
    }
  }

  /** Finds the representative (root) of the set containing `id`, compressing the path as it goes. */
  find(id: string): string {
    const parent = this.parent.get(id);
    if (parent === undefined) {
      throw new Error(`DisjointSet: unknown id "${id}"`);
    }
    if (parent !== id) {
      // path compression: point directly at the root so future finds are O(1)
      const root = this.find(parent);
      this.parent.set(id, root);
      return root;
    }
    return id;
  }

  /** Merges the sets containing `a` and `b`. Returns true if a merge happened. */
  union(a: string, b: string): boolean {
    const rootA = this.find(a);
    const rootB = this.find(b);
    if (rootA === rootB) return false;

    const rankA = this.rank.get(rootA)!;
    const rankB = this.rank.get(rootB)!;

    // union by rank: attach the shorter tree under the taller one
    if (rankA < rankB) {
      this.parent.set(rootA, rootB);
    } else if (rankA > rankB) {
      this.parent.set(rootB, rootA);
    } else {
      this.parent.set(rootB, rootA);
      this.rank.set(rootA, rankA + 1);
    }
    return true;
  }

  connected(a: string, b: string): boolean {
    return this.find(a) === this.find(b);
  }

  /** Groups every id by its resolved root, returning root -> member ids. */
  getGroups(): Map<string, string[]> {
    const groups = new Map<string, string[]>();
    for (const id of this.parent.keys()) {
      const root = this.find(id);
      if (!groups.has(root)) groups.set(root, []);
      groups.get(root)!.push(id);
    }
    return groups;
  }
}

/**
 * Runs Union-Find over the full edge list and returns a stable, densely
 * numbered cluster id (0, 1, 2, ...) for every node — ordered by cluster
 * size, descending, so cluster 0 is always the largest community.
 */
export function detectClusters(
  nodeIds: string[],
  edges: { source: string; target: string }[]
): Map<string, number> {
  const dsu = new DisjointSet(nodeIds);
  for (const edge of edges) {
    if (nodeIds.includes(edge.source) && nodeIds.includes(edge.target)) {
      dsu.union(edge.source, edge.target);
    }
  }

  const groups = [...dsu.getGroups().values()].sort((a, b) => b.length - a.length);

  const clusterOf = new Map<string, number>();
  groups.forEach((members, clusterIndex) => {
    for (const id of members) clusterOf.set(id, clusterIndex);
  });
  return clusterOf;
}
