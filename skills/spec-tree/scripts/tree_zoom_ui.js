// A spec tree page's diagram viewer: a click on a diagram opens it full screen, where it zooms and pans as an image
// viewer's picture does. Inlined after tree_zoom.mjs, whose fit and zoomAt it uses, in a module of its own so its
// names can't clash with the page's other scripts.

const LIMITS = { min: 0.05, max: 20 };
const MARGIN = 24;
// A press that moves less than this many pixels is a click, not a drag.
const CLICK_SLOP = 4;
const viewer = document.querySelector('dialog.viewer');
const stage = viewer.querySelector('.stage');

// The open diagram, the comment that holds its place on the page, its inline style before it moved, and its size.
let open = null;
let view = null;

function show() {
  open.svg.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
}
function refit() {
  view = fit(open.size, stage.getBoundingClientRect(), MARGIN);
  show();
}
function zoom(factor, point) {
  view = zoomAt(view, factor, point, LIMITS);
  show();
}
const center = () => {
  const r = stage.getBoundingClientRect();
  return { x: r.width / 2, y: r.height / 2 };
};

// The diagram moves into the viewer and back, rather than being copied, so its ids and styles stay single.
function openViewer(svg) {
  // D2 and Mermaid both give their SVG a viewBox. Its size is the diagram's at scale 1.
  const box = svg.viewBox.baseVal;
  const size = { width: box.width, height: box.height };
  const place = document.createComment('diagram in the viewer');
  open = { svg, place, style: svg.getAttribute('style'), size };
  svg.replaceWith(place);
  svg.style.width = `${size.width}px`;
  svg.style.height = `${size.height}px`;
  stage.append(svg);
  viewer.showModal();
  refit();
}
viewer.addEventListener('close', () => {
  const { svg, place, style } = open;
  if (style === null) svg.removeAttribute('style');
  else svg.setAttribute('style', style);
  place.replaceWith(svg);
  open = null;
});

document.addEventListener('click', (e) => {
  // A link inside a diagram is followed, not zoomed.
  if (viewer.open || e.target.closest('a')) return;
  const svg = e.target.closest('.d2 > svg, pre.mermaid > svg');
  if (svg) openViewer(svg);
});

stage.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    // A trackpad pinch arrives as a wheel event with ctrlKey set and small deltas, so it zooms faster per unit.
    const r = stage.getBoundingClientRect();
    zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), { x: e.clientX - r.left, y: e.clientY - r.top });
  },
  { passive: false },
);

// Dragging pans. A click on the empty area around the diagram closes the viewer, as a click on a backdrop does.
let press = null;
stage.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  press = { x: e.clientX, y: e.clientY, view, moved: false, onStage: e.target === stage };
  stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove', (e) => {
  if (!press) return;
  const dx = e.clientX - press.x;
  const dy = e.clientY - press.y;
  if (!press.moved && Math.hypot(dx, dy) < CLICK_SLOP) return;
  press.moved = true;
  stage.classList.add('dragging');
  view = { ...press.view, x: press.view.x + dx, y: press.view.y + dy };
  show();
});
stage.addEventListener('pointerup', () => {
  const closes = press && !press.moved && press.onStage;
  press = null;
  stage.classList.remove('dragging');
  if (closes) viewer.close();
});
stage.addEventListener('dblclick', refit);
viewer.querySelector('.close').addEventListener('click', () => viewer.close());

// Esc is handled here rather than left to the dialog, since VS Code's built-in browser doesn't close a dialog on Esc.
const zoomIn = () => zoom(1.25, center());
const KEYS = { Escape: () => viewer.close(), '+': zoomIn, '=': zoomIn, '-': () => zoom(0.8, center()), 0: refit };
viewer.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || !KEYS[e.key]) return;
  e.preventDefault();
  KEYS[e.key]();
});
addEventListener('resize', () => open && refit());
