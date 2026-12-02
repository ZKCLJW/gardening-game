// Mouse and keyboard for Sunpatch Hollow. The canvas reports a pointer position in stage
// coordinates; this module turns clicks into game intents (choose a tool, work a plot,
// buy a seed, sell the basket, sleep) and tracks the hand that render.js draws holding
// the current tool. Keys: 1-4 tools, Q cycles seeds, S sells, N sleeps, M mutes, H help.

import { CROPS } from './crops.js';
import { PLOT_COUNT, TOOLS } from './garden.js';
import {
  HELP_BUTTON,
  SELL_BUTTON,
  SLEEP_BUTTON,
  SOUND_BUTTON,
  inside,
  plotRect,
  seedBuyRect,
  seedRowRect,
  toolRect,
} from './layout.js';

export class Input {
  /**
   * handlers: { onPlot(index), onTool(tool), onSeedRow(cropId), onBuySeed(cropId),
   *             onSell(), onSleep(), onSound(), onHelp(), onAnyGesture() }
   */
  constructor(canvas, toStage, handlers) {
    this.handlers = handlers;
    this.mouse = { x: -100, y: -100, inside: false };
    canvas.addEventListener('pointermove', (event) => {
      const p = toStage(event);
      this.mouse.x = p.x;
      this.mouse.y = p.y;
      this.mouse.inside = true;
    });
    canvas.addEventListener('pointerleave', () => {
      this.mouse.inside = false;
    });
    canvas.addEventListener('pointerdown', (event) => {
      const p = toStage(event);
      this.mouse.x = p.x;
      this.mouse.y = p.y;
      this.mouse.inside = true;
      // A gesture the game itself consumes (leaving the title card, closing help)
      // must not also land on the beds underneath it.
      if (this.handlers.onAnyGesture()) return;
      this.click(p.x, p.y);
    });
    window.addEventListener('keydown', (event) => this.key(event));
  }

  click(x, y) {
    const h = this.handlers;
    if (inside(SOUND_BUTTON, x, y)) return h.onSound();
    if (inside(HELP_BUTTON, x, y)) return h.onHelp();
    if (inside(SLEEP_BUTTON, x, y)) return h.onSleep();
    if (inside(SELL_BUTTON, x, y)) return h.onSell();
    for (let i = 0; i < TOOLS.length; i += 1) {
      if (inside(toolRect(i), x, y)) return h.onTool(TOOLS[i]);
    }
    for (let i = 0; i < CROPS.length; i += 1) {
      if (inside(seedBuyRect(i), x, y)) return h.onBuySeed(CROPS[i].id);
      if (inside(seedRowRect(i), x, y)) return h.onSeedRow(CROPS[i].id);
    }
    for (let i = 0; i < PLOT_COUNT; i += 1) {
      if (inside(plotRect(i), x, y)) return h.onPlot(i);
    }
    return undefined;
  }

  key(event) {
    const h = this.handlers;
    const k = event.key.toLowerCase();
    if (k >= '1' && k <= '4') h.onTool(TOOLS[Number(k) - 1]);
    else if (k === 'q') h.onCycleSeed();
    else if (k === 's') h.onSell();
    else if (k === 'n' || k === 'enter') h.onSleep();
    else if (k === 'm') h.onSound();
    else if (k === 'h') h.onHelp();
    else return;
    h.onAnyGesture();
    event.preventDefault();
  }

  /** Index of the plot under the pointer, or -1 — render.js highlights it. */
  hoverPlot() {
    if (!this.mouse.inside) return -1;
    for (let i = 0; i < PLOT_COUNT; i += 1) {
      if (inside(plotRect(i), this.mouse.x, this.mouse.y)) return i;
    }
    return -1;
  }
}
