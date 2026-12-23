// Map-wheel zoom uses the pointer as its focus instead of the viewport center.
export const minMapZoom = 1;
export const maxMapZoom = 12;

export function wheelMapZoom(current: number, deltaY: number, deltaMode: number, viewportHeight: number, min = minMapZoom, max = maxMapZoom): number {
  const pixels = deltaY * (deltaMode === 1 ? 16 : deltaMode === 2 ? viewportHeight : 1);
  return Math.min(max, Math.max(min, current * Math.exp(-pixels * .002)));
}

export type MapZoomAnchor = { x: number; y: number; offsetX: number; offsetY: number };

export function getWheelAnchor(viewport: HTMLDivElement, board: SVGSVGElement, clientX: number, clientY: number): MapZoomAnchor {
  const bounds = viewport.getBoundingClientRect();
  const offsetX = clientX - bounds.left - viewport.clientLeft;
  const offsetY = clientY - bounds.top - viewport.clientTop;
  return {
    x: (viewport.scrollLeft + offsetX) / board.clientWidth,
    y: (viewport.scrollTop + offsetY) / board.clientHeight,
    offsetX, offsetY,
  };
}

export function restoreWheelAnchor(viewport: HTMLDivElement, board: SVGSVGElement, anchor: MapZoomAnchor) {
  viewport.scrollLeft = anchor.x * board.clientWidth - anchor.offsetX;
  viewport.scrollTop = anchor.y * board.clientHeight - anchor.offsetY;
}
