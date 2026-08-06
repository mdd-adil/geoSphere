import { useEffect, useRef, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import * as d3 from 'd3';
import { motion, AnimatePresence } from 'framer-motion';
import type { PropagationResult, RelationshipEdge, StakeholderNode } from '../../types';
import { useForceSimulation } from '../../hooks/useForceSimulation';
import { colorForCluster, colorForType, shade } from '../../utils/colors';
import { MiniMap } from './MiniMap';

export interface ForceGraphHandle {
  zoomToNode: (nodeId: string) => void;
  fitToScreen: () => void;
  getSvgElement: () => SVGSVGElement | null;
}

interface ForceGraphProps {
  nodes: StakeholderNode[];
  edges: RelationshipEdge[];
  selectedNodeId: string | null;
  onSelectNode: (id: string | null) => void;
  colorMode: 'type' | 'cluster' | 'risk';
  articulationPoints: Set<string>;
  propagation: PropagationResult | null;
}

interface RenderNode extends StakeholderNode {
  x: number;
  y: number;
}
interface RenderEdge {
  id: string;
  sourceId: string;
  targetId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  path: string;
  strength: number;
  riskImpact: number;
  relationshipType: RelationshipEdge['relationshipType'];
  trend: RelationshipEdge['trend'];
}

export const ForceGraph = forwardRef<ForceGraphHandle, ForceGraphProps>(function ForceGraph(
  { nodes, edges, selectedNodeId, onSelectNode, colorMode, articulationPoints, propagation },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomGroupRef = useRef<SVGGElement>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  const [dims, setDims] = useState({ width: 900, height: 600 });
  const [renderNodes, setRenderNodes] = useState<RenderNode[]>([]);
  const [renderEdges, setRenderEdges] = useState<RenderEdge[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, k: 1 });
  const nodesRef = useRef<StakeholderNode[]>(nodes);
  nodesRef.current = nodes;

  // ---- Responsive sizing ----
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      setDims({ width: Math.max(width, 300), height: Math.max(height, 300) });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // ---- Physics simulation ----
  useForceSimulation(nodes, edges, {
    width: dims.width,
    height: dims.height,
    onTick: (simNodes, simEdges) => {
      setRenderNodes(
        simNodes.map((n) => ({ ...n, x: n.x ?? 0, y: n.y ?? 0 }))
      );
      setRenderEdges(
        simEdges.map((e) => {
          const s = e.source as StakeholderNode;
          const t = e.target as StakeholderNode;
          const dx = t.x !== undefined && s.x !== undefined ? t.x - s.x : 0;
          const dy = t.y !== undefined && s.y !== undefined ? t.y - s.y : 0;
          const distance = Math.max(Math.hypot(dx, dy), 1);
          const curvature = Math.min(80, Math.max(18, distance * 0.22)) * (s.id < t.id ? 1 : -1);
          const normX = -dy / distance;
          const normY = dx / distance;
          const controlX = (s.x!== undefined && t.x !== undefined ? (s.x + t.x) / 2 : 0) + normX * curvature;
          const controlY = (s.y!== undefined && t.y !== undefined ? (s.y + t.y) / 2 : 0) + normY * curvature;
          return {
            id: e.id,
            sourceId: s.id,
            targetId: t.id,
            x1: s.x ?? 0,
            y1: s.y ?? 0,
            x2: t.x ?? 0,
            y2: t.y ?? 0,
            path: `M ${s.x ?? 0} ${s.y ?? 0} Q ${controlX} ${controlY} ${t.x ?? 0} ${t.y ?? 0}`,
            strength: (e as unknown as RelationshipEdge).strength,
            riskImpact: (e as unknown as RelationshipEdge).riskImpact,
            relationshipType: (e as unknown as RelationshipEdge).relationshipType,
            trend: (e as unknown as RelationshipEdge).trend,
          };
        })
      );
    },
  });

  // ---- Zoom & pan ----
  useEffect(() => {
    if (!svgRef.current || !zoomGroupRef.current) return;
    const svg = d3.select(svgRef.current);
    const zoomBehavior = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.25, 3.5])
      .on('zoom', (event) => {
        d3.select(zoomGroupRef.current).attr('transform', event.transform.toString());
        setTransform({ x: event.transform.x, y: event.transform.y, k: event.transform.k });
      });

    svg.call(zoomBehavior);
    zoomBehaviorRef.current = zoomBehavior;

    return () => {
      svg.on('.zoom', null);
    };
  }, []);

  const zoomToNode = useCallback(
    (nodeId: string) => {
      const node = renderNodes.find((n) => n.id === nodeId);
      if (!node || !svgRef.current || !zoomBehaviorRef.current) return;
      const svg = d3.select(svgRef.current);
      const targetScale = 1.6;
      const targetTransform = d3.zoomIdentity
        .translate(dims.width / 2, dims.height / 2)
        .scale(targetScale)
        .translate(-node.x, -node.y);
      svg.transition().duration(650).ease(d3.easeCubicOut).call(zoomBehaviorRef.current.transform, targetTransform);
    },
    [renderNodes, dims]
  );

  const fitToScreen = useCallback(() => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    const svg = d3.select(svgRef.current);
    svg
      .transition()
      .duration(500)
      .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
  }, []);

  useImperativeHandle(ref, () => ({
    zoomToNode,
    fitToScreen,
    getSvgElement: () => svgRef.current,
  }));

  // zoom to newly selected node (e.g. from search)
  useEffect(() => {
    if (selectedNodeId) zoomToNode(selectedNodeId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedNodeId]);

  // ---- Drag behavior ----
  const dragNode = useCallback((nodeId: string) => {
    return d3
      .drag<SVGGElement, unknown>()
      .on('start', function () {
        d3.select(this).raise();
      })
      .on('drag', function (event) {
        setRenderNodes((prev) =>
          prev.map((n) => (n.id === nodeId ? { ...n, x: event.x, y: event.y, fx: event.x, fy: event.y } : n))
        );
      });
  }, []);

  const nodeRadius = (n: StakeholderNode) => 9 + (n.influenceScore / 100) * 16;

  const colorFor = (n: StakeholderNode) => {
    if (colorMode === 'cluster') return colorForCluster(n.cluster);
    if (colorMode === 'risk') return n.riskScore >= 70 ? '#ff4d6a' : n.riskScore >= 40 ? '#ffb020' : '#9fef5f';
    return colorForType(n.type);
  };

  const edgeColor = (e: RenderEdge) => {
    if (e.riskImpact > 4) return '#ff5b73';
    if (e.relationshipType === 'Regulatory' || e.relationshipType === 'Adversarial') return '#ffb020';
    if (e.trend === 'up') return '#66e3b4';
    if (e.trend === 'down') return '#ff8b94';
    return '#3fd7ff';
  };

  const edgeStrokeDasharray = (e: RenderEdge) => {
    if (e.relationshipType === 'Media Coverage') return '5 4';
    if (e.trend === 'up') return '2 3';
    if (e.trend === 'down') return '7 4';
    return undefined;
  };

  const connectedIds = useCallback(
    (nodeId: string) => {
      const set = new Set<string>();
      for (const e of edges) {
        if (e.source === nodeId) set.add(e.target);
        if (e.target === nodeId) set.add(e.source);
      }
      return set;
    },
    [edges]
  );

  const activeHighlight = hoveredId ?? selectedNodeId;
  const highlightSet = activeHighlight ? connectedIds(activeHighlight) : null;

  const propagationSet = new Set(propagation?.visitedOrder ?? []);

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden rounded-2xl">
      <svg
        ref={svgRef}
        width={dims.width}
        height={dims.height}
        className="block cursor-grab active:cursor-grabbing"
        onClick={() => onSelectNode(null)}
      >
        <defs>
          <radialGradient id="bgGlow" cx="50%" cy="45%" r="70%">
            <stop offset="0%" stopColor="#0e131a" />
            <stop offset="100%" stopColor="#050709" />
          </radialGradient>
          <marker id="edgeArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#94a3b8" opacity="0.7" />
          </marker>
          {renderNodes.map((n) => (
            <radialGradient key={`glow-${n.id}`} id={`glow-${n.id}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={colorFor(n)} stopOpacity="0.55" />
              <stop offset="100%" stopColor={colorFor(n)} stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>
        <rect x={0} y={0} width={dims.width} height={dims.height} fill="url(#bgGlow)" />

        <g ref={zoomGroupRef}>
          {/* Edges */}
          <g>
            {renderEdges.map((e) => {
              const dimmed =
                Boolean(activeHighlight) &&
                e.sourceId !== activeHighlight &&
                e.targetId !== activeHighlight;
              return (
                <path
                  key={e.id}
                  d={e.path}
                  fill="none"
                  stroke={edgeColor(e)}
                  strokeOpacity={dimmed ? 0.08 : 0.22 + e.strength * 0.35}
                  strokeWidth={0.75 + e.strength * 2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={edgeStrokeDasharray(e)}
                  markerEnd="url(#edgeArrow)"
                />
              );
            })}
          </g>

          {/* Nodes */}
          <g>
            {renderNodes.map((n) => {
              const isSelected = n.id === selectedNodeId;
              const isHovered = n.id === hoveredId;
              const isDimmed = Boolean(
                activeHighlight && activeHighlight !== n.id && !highlightSet?.has(n.id)
              );
              const isCritical = articulationPoints.has(n.id);
              const isPropagating = propagationSet.has(n.id);
              const r = nodeRadius(n);
              const color = colorFor(n);

              return (
                <g
                  key={n.id}
                  transform={`translate(${n.x},${n.y})`}
                  onMouseEnter={() => setHoveredId(n.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={(evt) => {
                    evt.stopPropagation();
                    onSelectNode(n.id);
                  }}
                  ref={(el) => {
                    if (el) d3.select(el).call(dragNode(n.id) as any);
                  }}
                  className="cursor-pointer"
                  opacity={isDimmed ? 0.25 : 1}
                  style={{ transition: 'opacity 200ms ease' }}
                >
                  <circle
                    r={r + 12}
                    fill={color}
                    fillOpacity={0.06}
                    stroke={isSelected || isHovered ? shade(color, 18) : shade(color, -28)}
                    strokeWidth={1}
                    strokeOpacity={0.5}
                  />
                  {isPropagating && (
                    <circle r={r + 10} fill="none" stroke="#ffb020" strokeWidth={1.5} opacity={0.7}>
                      <animate attributeName="r" values={`${r + 6};${r + 22}`} dur="1s" repeatCount="2" />
                      <animate attributeName="opacity" values="0.8;0" dur="1s" repeatCount="2" />
                    </circle>
                  )}
                  {(isSelected || isHovered) && (
                    <circle r={r * 2.1} fill={`url(#glow-${n.id})`} />
                  )}
                  {isCritical && (
                    <circle
                      r={r + 5}
                      fill="none"
                      stroke="#ff4d6a"
                      strokeWidth={1.2}
                      strokeDasharray="2 3"
                      opacity={0.85}
                    />
                  )}
                  <circle
                    r={r}
                    fill={color}
                    fillOpacity={isSelected || isHovered ? 1 : 0.88}
                    stroke={isSelected ? '#fff' : shade(color, -20)}
                    strokeWidth={isSelected ? 2 : 1}
                  />
                  <circle r={Math.max(2.5, r * 0.18)} fill="#ffffff" fillOpacity={0.9} />
                  <circle r={Math.max(4, r * 0.42)} fill="none" stroke="#ffffff" strokeOpacity={0.16} strokeWidth={1} />
                  {(r > 13 || isHovered || isSelected) && (
                    <text
                      y={r + 13}
                      textAnchor="middle"
                      fontSize={10.5}
                      fontFamily="Inter, sans-serif"
                      fill="#cbd5e1"
                      className="pointer-events-none select-none"
                      style={{ textShadow: '0 1px 4px rgba(0,0,0,0.9)' }}
                    >
                      {n.name.length > 22 ? `${n.name.slice(0, 20)}…` : n.name}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </g>
      </svg>

      <div className="pointer-events-none absolute bottom-4 left-4">
        <div className="pointer-events-auto">
          <MiniMap nodes={renderNodes} width={dims.width} height={dims.height} viewportTransform={transform} />
        </div>
      </div>

      <AnimatePresence>
        {hoveredId && (
          <HoverTooltip node={renderNodes.find((n) => n.id === hoveredId) ?? null} transform={transform} />
        )}
      </AnimatePresence>
    </div>
  );
});

function HoverTooltip({
  node,
  transform,
}: {
  node: RenderNode | null;
  transform: { x: number; y: number; k: number };
}) {
  if (!node) return null;
  const screenX = node.x * transform.k + transform.x;
  const screenY = node.y * transform.k + transform.y;

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.12 }}
      className="glass pointer-events-none absolute z-10 w-52 rounded-xl p-3 text-xs"
      style={{ left: screenX + 20, top: screenY - 10 }}
    >
      <div className="font-medium text-slate-100">{node.name}</div>
      <div className="mt-0.5 text-[10px] text-slate-500 font-mono">
        {node.type} · {node.country}
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
        <MiniStat label="Risk" value={node.riskScore} />
        <MiniStat label="Infl." value={node.influenceScore} />
        <MiniStat label="Health" value={node.relationshipHealth} />
      </div>
    </motion.div>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md bg-white/[0.04] py-1">
      <div className="tabular text-slate-200">{value}</div>
      <div className="text-[8.5px] uppercase tracking-wide text-slate-600">{label}</div>
    </div>
  );
}
