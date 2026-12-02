// Screen geometry for Sunpatch Hollow's 1280x720 stage. render.js draws by these rects
// and input.js hit-tests by the same ones, so what you see is exactly what you can click.

import { COLS, ROWS } from './garden.js';
import { CROPS } from './crops.js';
import { SEASON_DAYS } from './weather.js';

export const VIEW = { width: 1280, height: 720 };

export const TOP_BAR = { x: 0, y: 0, w: 1280, h: 58 };
export const CALENDAR = { x: 16, y: 66, w: 948, h: 40 };
export const FIELD = { x: 16, y: 118, w: 948, h: 520 };
export const PANEL = { x: 980, y: 66, w: 284, h: 572 };
export const MESSAGE_BAR = { x: 16, y: 650, w: 948, h: 54 };

export const PLOT_W = 172;
export const PLOT_H = 152;
export const PLOT_GAP = 14;

/** Rect of plot `index` (row-major) inside the field. */
export function plotRect(index) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  const gridW = COLS * PLOT_W + (COLS - 1) * PLOT_GAP;
  const gridH = ROWS * PLOT_H + (ROWS - 1) * PLOT_GAP;
  return {
    x: FIELD.x + (FIELD.w - gridW) / 2 + col * (PLOT_W + PLOT_GAP),
    y: FIELD.y + (FIELD.h - gridH) / 2 + row * (PLOT_H + PLOT_GAP),
    w: PLOT_W,
    h: PLOT_H,
  };
}

/** Rect of one day cell in the season calendar strip. */
export function calendarCell(day) {
  const w = CALENDAR.w / SEASON_DAYS;
  return { x: CALENDAR.x + (day - 1) * w, y: CALENDAR.y, w, h: CALENDAR.h };
}

export const TOOLBAR = { x: PANEL.x + 14, y: PANEL.y + 40, w: PANEL.w - 28, h: 64 };
export const TOOL_W = (TOOLBAR.w - 3 * 8) / 4;

/** Rect of tool button `i` (0..3, in TOOLS order). */
export function toolRect(i) {
  return { x: TOOLBAR.x + i * (TOOL_W + 8), y: TOOLBAR.y, w: TOOL_W, h: TOOLBAR.h };
}

export const SEED_LIST = { x: PANEL.x + 14, y: TOOLBAR.y + TOOLBAR.h + 26, w: PANEL.w - 28, h: CROPS.length * 44 };

/** Rect of seed shelf row `i` (in CROPS order). */
export function seedRowRect(i) {
  return { x: SEED_LIST.x, y: SEED_LIST.y + i * 44, w: SEED_LIST.w, h: 40 };
}

/** The little "+" buy button at the right of a seed row. */
export function seedBuyRect(i) {
  const row = seedRowRect(i);
  return { x: row.x + row.w - 40, y: row.y + 5, w: 32, h: 30 };
}

export const BASKET_LIST = { x: PANEL.x + 14, y: SEED_LIST.y + SEED_LIST.h + 30, w: PANEL.w - 28, h: CROPS.length * 27 };

/** Rect of harvest basket row `i` (in CROPS order). */
export function basketRowRect(i) {
  return { x: BASKET_LIST.x, y: BASKET_LIST.y + i * 27, w: BASKET_LIST.w, h: 25 };
}

export const SELL_BUTTON = { x: PANEL.x + 14, y: BASKET_LIST.y + BASKET_LIST.h + 16, w: PANEL.w - 28, h: 38 };
export const SLEEP_BUTTON = { x: MESSAGE_BAR.x + MESSAGE_BAR.w - 168, y: MESSAGE_BAR.y + 7, w: 160, h: 40 };
export const SOUND_BUTTON = { x: 1196, y: 12, w: 34, h: 34 };
export const HELP_BUTTON = { x: 1152, y: 12, w: 34, h: 34 };

export function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}
