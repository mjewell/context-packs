// The pure part of a spec tree page's diagram viewer, inlined into the page ahead of tree_zoom_ui.js and tested under
// node. A view is { scale, x, y }: the diagram is drawn at scale, with its top left corner at (x, y) on the screen.

// The view that fits a diagram of size inside the viewport, centered, with margin left on every side.
export function fit(size, viewport, margin) {
  const scale = Math.min((viewport.width - 2 * margin) / size.width, (viewport.height - 2 * margin) / size.height);
  return {
    scale,
    x: (viewport.width - size.width * scale) / 2,
    y: (viewport.height - size.height * scale) / 2,
  };
}

// The view zoomed by factor about point, a spot on the screen, so the part of the diagram under it stays there. The
// scale stays within limits.min and limits.max.
export function zoomAt(view, factor, point, limits) {
  const scale = Math.min(limits.max, Math.max(limits.min, view.scale * factor));
  const ratio = scale / view.scale;
  return { scale, x: point.x - (point.x - view.x) * ratio, y: point.y - (point.y - view.y) * ratio };
}
