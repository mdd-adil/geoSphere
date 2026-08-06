import type { StakeholderNode } from '../../types';
import { colorForType } from '../../utils/colors';

interface MiniMapProps {
  nodes: StakeholderNode[];
  width: number;
  height: number;
  viewportTransform: { x: number; y: number; k: number };
  miniWidth?: number;
  miniHeight?: number;
}

/** Small proportional overview of the full graph with a viewport rectangle. */
export function MiniMap({
  nodes,
  width,
  height,
  viewportTransform,
  miniWidth = 160,
  miniHeight = 110,
}: MiniMapProps) {
  if (!width || !height) return null;
  const scaleX = miniWidth / width;
  const scaleY = miniHeight / height;

  const { x, y, k } = viewportTransform;
  // visible rect in world coordinates, then scaled into mini-map space
  const rectX = (-x / k) * scaleX;
  const rectY = (-y / k) * scaleY;
  const rectW = (width / k) * scaleX;
  const rectH = (height / k) * scaleY;

  return (
    <div className="glass rounded-xl p-2">
      <svg width={miniWidth} height={miniHeight} className="block">
        <rect x={0} y={0} width={miniWidth} height={miniHeight} rx={8} fill="rgba(255,255,255,0.02)" />
        {nodes.map((n) => (
          <circle
            key={n.id}
            cx={(n.x ?? 0) * scaleX}
            cy={(n.y ?? 0) * scaleY}
            r={1.6}
            fill={colorForType(n.type)}
            opacity={0.85}
          />
        ))}
        <rect
          x={Math.max(0, rectX)}
          y={Math.max(0, rectY)}
          width={Math.min(miniWidth, rectW)}
          height={Math.min(miniHeight, rectH)}
          fill="rgba(63,215,255,0.08)"
          stroke="#3fd7ff"
          strokeWidth={1}
          rx={3}
        />
      </svg>
    </div>
  );
}
