import type { GraphDataset } from '../types';

/** Triggers a browser download of the given dataset as a formatted JSON file. */
export function exportGraphAsJSON(dataset: GraphDataset, filename = 'geosphere-export.json') {
  const payload = JSON.stringify(
    dataset,
    (key, value) => (['x', 'y', 'vx', 'vy', 'fx', 'fy'].includes(key) ? undefined : value),
    2
  );
  const blob = new Blob([payload], { type: 'application/json' });
  downloadBlob(blob, filename);
}

/** Serializes an SVG element to a PNG and triggers a download — used for "Screenshot Export". */
export async function exportSvgAsPng(svgElement: SVGSVGElement, filename = 'geosphere-graph.png') {
  const serializer = new XMLSerializer();
  const clone = svgElement.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

  const bbox = svgElement.getBoundingClientRect();
  const width = bbox.width || 1600;
  const height = bbox.height || 900;
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));

  const svgString = serializer.serializeToString(clone);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = url;
  });

  const canvas = document.createElement('canvas');
  canvas.width = width * 2; // retina export
  canvas.height = height * 2;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0a0d12';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.scale(2, 2);
  ctx.drawImage(img, 0, 0, width, height);

  URL.revokeObjectURL(url);

  canvas.toBlob((blob) => {
    if (blob) downloadBlob(blob, filename);
  }, 'image/png');
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
