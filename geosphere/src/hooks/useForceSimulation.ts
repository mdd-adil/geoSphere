import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { RelationshipEdge, SimEdge, StakeholderNode } from '../types';

interface Options {
  width: number;
  height: number;
  onTick: (nodes: StakeholderNode[], edges: SimEdge[]) => void;
}

/**
 * Wraps d3-force to drive a physics-based layout: link, many-body charge,
 * collision, and centering forces. Node size (influence) affects both
 * collision radius and charge strength so influential stakeholders push
 * their neighbors outward, mirroring their real-world "gravity".
 */
export function useForceSimulation(
  nodes: StakeholderNode[],
  edges: RelationshipEdge[],
  { width, height, onTick }: Options
) {
  const simRef = useRef<d3.Simulation<StakeholderNode, SimEdge> | null>(null);

  useEffect(() => {
    if (!width || !height) return;

    // preserve prior positions across data updates so nodes don't jump
    const previousPositions = new Map(
      (simRef.current?.nodes() ?? []).map((n) => [n.id, { x: n.x, y: n.y }])
    );

    const simNodes: StakeholderNode[] = nodes.map((n) => {
      const prior = previousPositions.get(n.id);
      return {
        ...n,
        x: prior?.x ?? width / 2 + (Math.random() - 0.5) * 100,
        y: prior?.y ?? height / 2 + (Math.random() - 0.5) * 100,
      };
    });

    const simEdges: SimEdge[] = edges.map((e) => ({ ...e }));

    const radiusFor = (n: StakeholderNode) => 10 + (n.influenceScore / 100) * 18;

    const simulation = d3
      .forceSimulation<StakeholderNode>(simNodes)
      .force(
        'link',
        d3
          .forceLink<StakeholderNode, SimEdge>(simEdges as any)
          .id((d) => d.id)
          .distance((d) => 90 + (1 - (d as unknown as RelationshipEdge).strength) * 140)
          .strength((d) => 0.15 + (d as unknown as RelationshipEdge).strength * 0.35)
      )
      .force(
        'charge',
        d3.forceManyBody<StakeholderNode>().strength((d) => -140 - d.influenceScore * 3.2)
      )
      .force('center', d3.forceCenter(width / 2, height / 2).strength(0.05))
      .force(
        'collision',
        d3.forceCollide<StakeholderNode>().radius((d) => radiusFor(d) + 14)
      )
      .force('x', d3.forceX(width / 2).strength(0.02))
      .force('y', d3.forceY(height / 2).strength(0.02))
      .alpha(1)
      .alphaDecay(0.02);

    simulation.on('tick', () => {
      onTick(simulation.nodes(), simEdges);
    });

    simRef.current = simulation;

    return () => {
      simulation.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes, edges, width, height]);

  return simRef;
}
