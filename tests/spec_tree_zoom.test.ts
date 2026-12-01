import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

// The diagram viewer's pure zoom logic is a module, so its tests import it, as the page does.
import { fit, zoomAt } from '../skills/spec-tree/scripts/tree_zoom.mjs';
import { exits, includes } from './expect.ts';
import { SMALL, TreeCase } from './tree_case.ts';

/** Where a diagram first sits when it opens full screen. */
describe('fitting a diagram to the screen', () => {
  test('scales a tall diagram to the screens height, centered across', () => {
    const view = fit({ width: 200, height: 2000 }, { width: 1000, height: 800 }, 0);

    assert.deepEqual(view, { scale: 0.4, x: 460, y: 0 });
  });

  test('leaves the margin on every side', () => {
    const view = fit({ width: 100, height: 100 }, { width: 300, height: 300 }, 50);

    assert.deepEqual(view, { scale: 2, x: 50, y: 50 });
  });
});

/** Zooming keeps the point under the cursor still, as an image viewer does. */
describe('zooming a diagram', () => {
  const limits = { min: 0.1, max: 10 };

  test('keeps the point under the cursor in place', () => {
    const view = zoomAt({ scale: 1, x: 0, y: 0 }, 2, { x: 100, y: 50 }, limits);

    assert.deepEqual(view, { scale: 2, x: -100, y: -50 });
  });

  test('stops at the largest scale', () => {
    const view = zoomAt({ scale: 8, x: 0, y: 0 }, 2, { x: 0, y: 0 }, limits);

    assert.equal(view.scale, 10);
  });

  test('stops at the smallest scale', () => {
    const view = zoomAt({ scale: 0.2, x: 0, y: 0 }, 0.25, { x: 0, y: 0 }, limits);

    assert.equal(view.scale, 0.1);
  });
});

/** The page holds the viewer a diagram opens in. */
describe('the diagram viewer on the page', () => {
  test('the page holds the viewer and its script', async (t) => {
    const c = await TreeCase.make(t);
    c.write('review.tree.md', SMALL);

    const result = await c.trees('render', 'review.tree.md');

    exits(result, 0);
    const page = c.read('review.tree.html');
    includes(page, '<dialog class="viewer" aria-label="Diagram">');
    includes(page, 'export function zoomAt');
  });
});
