// All drawing for Sunpatch Hollow: the sky over the Hollow, the fifteen beds and their
// crops, the season calendar strip, the tool belt, the seed shelf and harvest basket on
// the side panel, the gardener's hand holding its tool, and the title / season-end /
// help overlays. The beds stay the hero: the panel is quiet wood and cream.

import { CROPS, STAGE_NAMES, sellPriceOn } from './crops.js';
import { DAY_SECONDS, ENERGY_MAX, GOAL_COINS, stageOf } from './garden.js';
import { SEASON_DAYS } from './weather.js';
import {
  BASKET_LIST,
  CALENDAR,
  FIELD,
  HELP_BUTTON,
  MESSAGE_BAR,
  PANEL,
  SEED_LIST,
  SELL_BUTTON,
  SLEEP_BUTTON,
  SOUND_BUTTON,
  TOP_BAR,
  VIEW,
  basketRowRect,
  calendarCell,
  plotRect,
  seedBuyRect,
  seedRowRect,
  toolRect,
} from './layout.js';
import {
  circle,
  drawAphids,
  drawBasket,
  drawDroplets,
  drawHand,
  drawPlant,
  drawSeedPouch,
  drawSprayBottle,
  drawStar,
  drawWateringCan,
  drawWeatherGlyph,
  fillRRect,
  leaf,
  rrect,
} from './art.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const INK = '#2e2418';
const CREAM = '#fdf6e3';
const WOOD = '#8a6844';
const WOOD_DARK = '#6f5133';

function text(ctx, str, x, y, { size = 16, color = INK, align = 'left', bold = false, alpha = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.font = `${bold ? '700 ' : ''}${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
  ctx.restore();
}

/** Sky colour by the fraction of the day gone: dawn gold, noon blue, dusk amber. */
function skyColors(frac) {
  if (frac < 0.25) return ['#ffe3a3', '#bfe3f2'];
  if (frac < 0.7) return ['#a8dcf5', '#d8f3dc'];
  return ['#f7b267', '#f4845f'];
}

function drawSky(ctx, garden, t) {
  const frac = garden.dayClock / DAY_SECONDS;
  const [top, bottom] = skyColors(frac);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Wet weather greys the whole sky down.
  const wet = garden.weatherToday();
  if (wet.id === 'rain' || wet.id === 'storm') {
    ctx.fillStyle = wet.id === 'storm' ? 'rgba(70, 84, 104, 0.34)' : 'rgba(90, 110, 130, 0.22)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  // Sun travelling its arc.
  const sunX = 90 + frac * 820;
  const sunY = 96 - Math.sin(frac * Math.PI) * 52;
  if (garden.weatherToday().id === 'sun') drawWeatherGlyph(ctx, 'sun', sunX, sunY, 1.7);
  // Two lazy clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (const [cx, cy, s] of [[300 + Math.sin(t * 0.05) * 8, 34, 1], [760, 26, 0.7]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 30 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 18 * s, cy + 3 * s, 22 * s, 9 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (garden.raining) {
    ctx.strokeStyle = 'rgba(90, 140, 190, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 46; i += 1) {
      const x = ((i * 173) % 1280) + ((t * 320 + i * 37) % 60);
      const y = (i * 97 + t * 560) % 720;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y + 16);
    }
    ctx.stroke();
  }
}

function drawTopBar(ctx, garden, muted) {
  fillRRect(ctx, TOP_BAR.x + 8, TOP_BAR.y + 6, TOP_BAR.w - 16, TOP_BAR.h - 10, 12, 'rgba(46,36,24,0.82)');
  text(ctx, 'SUNPATCH HOLLOW', 26, 30, { size: 21, color: '#ffd94d', bold: true });
  // Day pill + weather now.
  fillRRect(ctx, 268, 14, 218, 32, 16, CREAM);
  const label = garden.day <= SEASON_DAYS ? `Spring · Day ${garden.day} of ${SEASON_DAYS}` : `Day ${garden.day} · Endless`;
  text(ctx, label, 288, 31, { size: 15, bold: true });
  drawWeatherGlyph(ctx, garden.weatherToday().id, 462, 30, 0.85);
  // Day progress: a little sun track.
  fillRRect(ctx, 506, 24, 150, 12, 6, 'rgba(255,255,255,0.35)');
  fillRRect(ctx, 506, 24, 150 * Math.min(1, garden.dayClock / DAY_SECONDS), 12, 6, '#ffd94d');
  // Coins and goal.
  circle(ctx, 700, 30, 10, '#f5b921');
  text(ctx, 'c', 700, 31, { size: 12, bold: true, color: '#8a5f00', align: 'center' });
  text(ctx, `${garden.coins}`, 718, 31, { size: 19, color: CREAM, bold: true });
  text(ctx, `Earned ${garden.earned} / ${GOAL_COINS} goal`, 800, 31, { size: 14, color: '#e8dcc0' });
  // Energy.
  text(ctx, 'Energy', 986, 31, { size: 14, color: '#e8dcc0', align: 'right' });
  fillRRect(ctx, 996, 22, 130, 16, 8, 'rgba(255,255,255,0.3)');
  fillRRect(ctx, 996, 22, 130 * (garden.energy / ENERGY_MAX), 16, 8, garden.energy > 25 ? '#8ed94f' : '#e8492f');
  // Sound + help buttons.
  for (const [rect, glyph] of [[HELP_BUTTON, '?'], [SOUND_BUTTON, muted ? '✕' : '♪']]) {
    fillRRect(ctx, rect.x, rect.y, rect.w, rect.h, 9, CREAM);
    text(ctx, glyph, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, { size: 18, bold: true, align: 'center' });
  }
}

/** The season's calendar: 14 cells, weather glyphs, today ringed, past days checked. */
function drawCalendar(ctx, garden) {
  fillRRect(ctx, CALENDAR.x, CALENDAR.y, CALENDAR.w, CALENDAR.h, 10, 'rgba(253,246,227,0.92)');
  for (let day = 1; day <= SEASON_DAYS; day += 1) {
    const cell = calendarCell(day);
    const isToday = day === garden.day;
    const isPast = day < garden.day;
    if (isToday) {
      fillRRect(ctx, cell.x + 2, cell.y + 3, cell.w - 4, cell.h - 6, 8, '#ffd94d');
    }
    drawWeatherGlyph(ctx, garden.forecast[day - 1].id, cell.x + cell.w / 2, cell.y + 15, 0.62);
    text(ctx, `${day}`, cell.x + cell.w / 2, cell.y + 32, {
      size: 11,
      bold: isToday,
      align: 'center',
      color: isPast ? '#9b8b6d' : INK,
      alpha: isPast ? 0.75 : 1,
    });
    if (isPast) text(ctx, '✓', cell.x + cell.w - 9, cell.y + 9, { size: 10, color: '#57a639', align: 'center' });
  }
}

function drawField(ctx, garden, t, hover) {
  // Grass with mown stripes and a soft border of flowers.
  fillRRect(ctx, FIELD.x, FIELD.y, FIELD.w, FIELD.h, 16, '#79b657');
  ctx.save();
  rrect(ctx, FIELD.x, FIELD.y, FIELD.w, FIELD.h, 16);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let i = 0; i < 6; i += 1) {
    if (i % 2 === 0) ctx.fillRect(FIELD.x + i * (FIELD.w / 6), FIELD.y, FIELD.w / 6, FIELD.h);
  }
  // Flower specks along the top edge.
  const dots = ['#ff8fab', '#ffd94d', '#ffffff', '#c39bff'];
  for (let i = 0; i < 26; i += 1) {
    const x = FIELD.x + 18 + ((i * 137) % (FIELD.w - 36));
    const y = FIELD.y + 8 + ((i * 53) % 14);
    circle(ctx, x, y, 2.6, dots[i % dots.length]);
  }
  ctx.restore();
  // The beds.
  for (let i = 0; i < garden.plots.length; i += 1) drawPlot(ctx, garden, i, t, i === hover);
}

function drawPlot(ctx, garden, index, t, hovered) {
  const rect = plotRect(index);
  const plot = garden.plots[index];
  // Wooden bed frame.
  fillRRect(ctx, rect.x - 5, rect.y - 5, rect.w + 10, rect.h + 10, 12, WOOD);
  fillRRect(ctx, rect.x - 5, rect.y - 5, rect.w + 10, 10, 12, WOOD_DARK);
  // Soil: dry soil is pale, wet soil is deep brown.
  const wet = plot.moisture / 100;
  const soil = `rgb(${Math.round(146 - wet * 62)}, ${Math.round(104 - wet * 44)}, ${Math.round(62 - wet * 24)})`;
  fillRRect(ctx, rect.x, rect.y, rect.w, rect.h, 8, soil);
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.13)';
  ctx.lineWidth = 3;
  for (let r = 1; r <= 3; r += 1) {
    ctx.beginPath();
    ctx.moveTo(rect.x + 10, rect.y + (rect.h / 4) * r);
    ctx.lineTo(rect.x + rect.w - 10, rect.y + (rect.h / 4) * r);
    ctx.stroke();
  }
  const cx = rect.x + rect.w / 2;
  const baseY = rect.y + rect.h - 26;
  if (plot.cropId !== null) {
    const crop = CROPS.find((c) => c.id === plot.cropId);
    const stage = stageOf(plot);
    const withered = plot.health <= 0;
    ctx.save();
    if (withered) ctx.globalAlpha = 0.55;
    const sway = Math.sin(t * 1.6 + index * 1.3) * (stage >= 2 ? 1.6 : 0.4);
    const pop = plot.justPlanted > 0 ? 1 + plot.justPlanted * 0.5 : 1;
    ctx.translate(cx, baseY);
    ctx.scale(pop, pop);
    ctx.translate(-cx, -baseY);
    drawPlant(ctx, crop, stage, cx, baseY, withered ? 0 : sway);
    ctx.restore();
    if (withered) {
      text(ctx, 'withered', cx, rect.y + 20, { size: 13, color: '#5d4126', bold: true, align: 'center' });
    } else {
      // Stage label chip, sized to its words so long names never spill.
      const ready = stage === 4;
      const label = `${crop.name} · ${STAGE_NAMES[stage]}`;
      ctx.font = '700 10.5px "Trebuchet MS", "Segoe UI", sans-serif';
      const chipW = Math.min(rect.w - 40, ctx.measureText(label).width + 16);
      fillRRect(ctx, rect.x + 8, rect.y + 8, chipW, 20, 10, ready ? '#ffd94d' : 'rgba(253,246,227,0.88)');
      text(ctx, label, rect.x + 8 + chipW / 2, rect.y + 18.5, { size: 10.5, bold: true, align: 'center' });
      if (ready) {
        const tw = 0.6 + Math.sin(t * 5 + index) * 0.25;
        drawStar(ctx, rect.x + rect.w - 18, rect.y + 18, 8 * tw + 3, '#ffd94d');
      }
      if (plot.pest) drawAphids(ctx, cx + 26, baseY - 52, t + index);
      if (plot.moisture < 30) {
        text(ctx, 'thirsty!', rect.x + rect.w - 34, rect.y + rect.h - 14, { size: 11.5, color: '#ffe9a8', bold: true, align: 'center' });
      }
    }
  } else {
    text(ctx, 'empty bed', cx, rect.y + rect.h / 2, { size: 13, color: 'rgba(253,246,227,0.75)', align: 'center' });
  }
  // Moisture gauge along the bed's foot.
  fillRRect(ctx, rect.x + 8, rect.y + rect.h - 12, rect.w - 16, 6, 3, 'rgba(0,0,0,0.28)');
  fillRRect(ctx, rect.x + 8, rect.y + rect.h - 12, (rect.w - 16) * (plot.moisture / 100), 6, 3, '#5aa7d6');
  if (hovered) {
    ctx.save();
    rrect(ctx, rect.x - 8, rect.y - 8, rect.w + 16, rect.h + 16, 14);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }
}

const TOOL_DEFS = [
  { id: 'seed', label: 'Seeds', key: '1' },
  { id: 'water', label: 'Water', key: '2' },
  { id: 'spray', label: 'Spray', key: '3' },
  { id: 'harvest', label: 'Pick', key: '4' },
];

function drawToolIcon(ctx, tool, cx, cy, garden) {
  if (tool === 'seed') {
    const crop = CROPS.find((c) => c.id === garden.selectedSeed);
    drawSeedPouch(ctx, cx, cy - 2, 1.05, crop.fruit);
  } else if (tool === 'water') drawWateringCan(ctx, cx, cy - 4, 0.95);
  else if (tool === 'spray') drawSprayBottle(ctx, cx, cy - 2, 1.15);
  else drawBasket(ctx, cx, cy - 2, 1.1);
}

function drawPanel(ctx, garden, t) {
  fillRRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14, '#a87f52');
  fillRRect(ctx, PANEL.x + 6, PANEL.y + 6, PANEL.w - 12, PANEL.h - 12, 11, CREAM);
  text(ctx, 'GARDENER’S BELT', PANEL.x + PANEL.w / 2, PANEL.y + 24, { size: 14, bold: true, align: 'center', color: WOOD_DARK });
  // Tool belt.
  TOOL_DEFS.forEach((def, i) => {
    const rect = toolRect(i);
    const active = garden.tool === def.id;
    fillRRect(ctx, rect.x, rect.y, rect.w, rect.h, 10, active ? '#ffd94d' : '#efe3c8');
    if (active) {
      ctx.save();
      rrect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
      ctx.strokeStyle = '#b8860b';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }
    drawToolIcon(ctx, def.id, rect.x + rect.w / 2, rect.y + 26, garden);
    text(ctx, def.label, rect.x + rect.w / 2, rect.y + 52, { size: 11.5, bold: true, align: 'center' });
    text(ctx, def.key, rect.x + rect.w - 8, rect.y + 10, { size: 10, color: '#9b8b6d', align: 'center' });
  });
  // Seed shelf.
  text(ctx, 'SEED SHELF — click to carry, + to buy', PANEL.x + 16, SEED_LIST.y - 12, { size: 12.5, bold: true, color: WOOD_DARK });
  CROPS.forEach((crop, i) => {
    const row = seedRowRect(i);
    const selected = garden.tool === 'seed' && garden.selectedSeed === crop.id;
    fillRRect(ctx, row.x, row.y, row.w, row.h, 9, selected ? '#ffe9a8' : '#f3ead2');
    circle(ctx, row.x + 17, row.y + 20, 9, crop.fruit);
    circle(ctx, row.x + 17, row.y + 20, 4.5, crop.leaf);
    text(ctx, crop.name, row.x + 32, row.y + 14, { size: 13.5, bold: true });
    text(ctx, `${crop.days}d · sells ${crop.sellPrice}c`, row.x + 32, row.y + 29, { size: 10.5, color: '#7a6a4d' });
    text(ctx, `×${garden.seeds[crop.id]}`, row.x + row.w - 52, row.y + 20, { size: 14, bold: true, align: 'right' });
    const buy = seedBuyRect(i);
    fillRRect(ctx, buy.x, buy.y, buy.w, buy.h, 7, garden.coins >= crop.seedCost ? '#57a639' : '#b9ac8e');
    text(ctx, `+${crop.seedCost}c`, buy.x + buy.w / 2, buy.y + buy.h / 2 + 1, { size: 11, bold: true, color: '#fff', align: 'center' });
  });
  // Harvest basket.
  text(ctx, 'HARVEST BASKET', PANEL.x + 16, BASKET_LIST.y - 12, { size: 12.5, bold: true, color: WOOD_DARK });
  const favourite = garden.favouriteToday();
  CROPS.forEach((crop, i) => {
    const row = basketRowRect(i);
    const count = garden.basket[crop.id];
    circle(ctx, row.x + 9, row.y + 13, 6.5, crop.fruit);
    text(ctx, crop.name, row.x + 22, row.y + 13, { size: 12.5, alpha: count > 0 ? 1 : 0.55 });
    const priceNote = favourite.id === crop.id ? ` ${sellPriceOn(crop.id, garden.day)}c ★` : ` ${sellPriceOn(crop.id, garden.day)}c`;
    text(ctx, `×${count} ·${priceNote}`, row.x + row.w - 4, row.y + 13, {
      size: 12,
      bold: count > 0,
      align: 'right',
      color: favourite.id === crop.id ? '#b8860b' : INK,
      alpha: count > 0 ? 1 : 0.55,
    });
  });
  text(ctx, `★ market favourite today: ${favourite.name} (1.5×)`, PANEL.x + 16, BASKET_LIST.y + BASKET_LIST.h + 2, { size: 11, color: '#b8860b' });
  // Sell button.
  const canSell = garden.basketCount() > 0;
  fillRRect(ctx, SELL_BUTTON.x, SELL_BUTTON.y, SELL_BUTTON.w, SELL_BUTTON.h, 10, canSell ? '#e8a13a' : '#cfc2a4');
  text(ctx, `SELL HARVEST  (S)`, SELL_BUTTON.x + SELL_BUTTON.w / 2, SELL_BUTTON.y + SELL_BUTTON.h / 2 + 1, {
    size: 15,
    bold: true,
    color: '#fff',
    align: 'center',
  });
}

function drawMessageBar(ctx, garden) {
  fillRRect(ctx, MESSAGE_BAR.x, MESSAGE_BAR.y, MESSAGE_BAR.w, MESSAGE_BAR.h, 12, 'rgba(46,36,24,0.85)');
  text(ctx, garden.message, MESSAGE_BAR.x + 18, MESSAGE_BAR.y + MESSAGE_BAR.h / 2, { size: 15.5, color: CREAM });
  fillRRect(ctx, SLEEP_BUTTON.x, SLEEP_BUTTON.y, SLEEP_BUTTON.w, SLEEP_BUTTON.h, 10, '#5b7fb8');
  text(ctx, 'Sleep ▸ Dawn (N)', SLEEP_BUTTON.x + SLEEP_BUTTON.w / 2, SLEEP_BUTTON.y + SLEEP_BUTTON.h / 2 + 1, {
    size: 14,
    bold: true,
    color: '#fff',
    align: 'center',
  });
}

/** The hand in the world: it holds the current tool wherever the pointer rests. */
function drawHandWithTool(ctx, garden, mouse, t, waterFx) {
  if (!mouse.inside) return;
  const { x, y } = mouse;
  if (garden.tool === 'water') {
    drawWateringCan(ctx, x - 6, y - 16, 1.25);
    if (waterFx && t - waterFx.t0 < 0.6) drawDroplets(ctx, x - 34, y + 2, t - waterFx.t0);
  } else if (garden.tool === 'seed') {
    const crop = CROPS.find((c) => c.id === garden.selectedSeed);
    drawSeedPouch(ctx, x - 2, y - 8, 1.15, crop.fruit);
  } else if (garden.tool === 'spray') {
    drawSprayBottle(ctx, x - 2, y - 10, 1.35);
  } else {
    drawBasket(ctx, x - 2, y - 6, 1.2);
  }
  drawHand(ctx, x + 8, y + 6);
}

function drawTitleOverlay(ctx, garden, t) {
  ctx.fillStyle = 'rgba(38, 54, 24, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  fillRRect(ctx, 290, 168, 700, 330, 22, CREAM);
  text(ctx, 'SUNPATCH HOLLOW', 640, 226, { size: 44, bold: true, align: 'center', color: '#3c7a34' });
  text(ctx, 'a little garden season', 640, 264, { size: 19, align: 'center', color: '#7a6a4d' });
  leaf(ctx, 470, 300, 26, -2.6, '#57a639');
  leaf(ctx, 810, 300, 26, -0.55, '#57a639');
  text(ctx, 'Plant seeds, keep the soil moist, chase the aphids off,', 640, 322, { size: 16.5, align: 'center' });
  text(ctx, 'and sell your harvest before spring runs out.', 640, 346, { size: 16.5, align: 'center' });
  text(ctx, `Earn ${GOAL_COINS} coins in ${SEASON_DAYS} days to win the season.`, 640, 378, { size: 16.5, bold: true, align: 'center' });
  const pulse = 1 + Math.sin(t * 3) * 0.02;
  ctx.save();
  ctx.translate(640, 440);
  ctx.scale(pulse, pulse);
  fillRRect(ctx, -130, -24, 260, 48, 24, '#57a639');
  text(ctx, 'CLICK TO START GARDENING', 0, 2, { size: 16, bold: true, color: '#fff', align: 'center' });
  ctx.restore();
  text(ctx, 'Mouse + keys 1-4 · Q seed · S sell · N sleep', 640, 528, { size: 13, align: 'center', color: '#e8dcc0' });
}

function drawSeasonOverlay(ctx, garden) {
  ctx.fillStyle = 'rgba(38, 54, 24, 0.5)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  fillRRect(ctx, 320, 180, 640, 320, 22, CREAM);
  const won = garden.earned >= GOAL_COINS;
  text(ctx, won ? 'A BOUNTIFUL SEASON!' : 'SPRING RESTS', 640, 232, { size: 34, bold: true, align: 'center', color: '#3c7a34' });
  const rating = garden.earned >= 1500 ? 'Bloom Master' : garden.earned >= GOAL_COINS ? 'True Gardener' : garden.earned >= 150 ? 'Keen Sprout' : 'Sleepy Seedling';
  for (let i = 0; i < 3; i += 1) {
    const lit = garden.earned >= [150, GOAL_COINS, 1500][i];
    drawStar(ctx, 590 + i * 50, 276, 17, lit ? '#ffd94d' : '#ddd2b8');
  }
  text(ctx, `Rank: ${rating}`, 640, 322, { size: 20, bold: true, align: 'center' });
  text(ctx, `Coins earned at market: ${garden.earned}`, 640, 362, { size: 17, align: 'center' });
  text(ctx, `Produce harvested: ${garden.harvested}`, 640, 390, { size: 17, align: 'center' });
  text(ctx, `Coins in purse: ${garden.coins}`, 640, 418, { size: 17, align: 'center' });
  text(ctx, 'Click to keep gardening — the Hollow turns endless.', 640, 466, { size: 14, align: 'center', color: '#7a6a4d' });
}

function drawHelpOverlay(ctx) {
  ctx.fillStyle = 'rgba(38, 54, 24, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  fillRRect(ctx, 340, 130, 600, 470, 20, CREAM);
  text(ctx, 'HOW TO GARDEN', 640, 172, { size: 26, bold: true, align: 'center', color: '#3c7a34' });
  const lines = [
    ['Seeds (1)', 'Pick a crop on the seed shelf, then click an empty bed.'],
    ['Water (2)', 'Click a bed to soak it. Crops grow only in moist soil.'],
    ['Spray (3)', 'Aphids stall a crop and sap it. Mist them away fast.'],
    ['Pick (4)', 'Harvest glowing Ready crops into the basket.'],
    ['Sell (S)', 'The market favourite pays 1.5× — watch the basket stars.'],
    ['Sleep (N)', 'Dawn dries the beds, grows the watered, rolls the weather.'],
    ['', 'Rain waters everything. Storms flatten a crop. Dry beds wilt.'],
    ['', `Earn ${GOAL_COINS} coins before day ${SEASON_DAYS + 1} to win spring.`],
  ];
  lines.forEach(([head, body], i) => {
    const y = 224 + i * 44;
    if (head) text(ctx, head, 392, y, { size: 15.5, bold: true, color: '#6f5133' });
    text(ctx, body, 392, y + 19, { size: 14, color: INK });
  });
  text(ctx, 'Click anywhere to return to the garden.', 640, 566, { size: 13, align: 'center', color: '#7a6a4d' });
}

/**
 * Draw the whole stage. view: { screen, mouse, hover, t, waterFx, muted, help }.
 */
export function draw(ctx, garden, view) {
  drawSky(ctx, garden, view.t);
  drawField(ctx, garden, view.t, view.screen === SCREEN_PLAY ? view.hover : -1);
  drawCalendar(ctx, garden);
  drawTopBar(ctx, garden, view.muted);
  drawPanel(ctx, garden, view.t);
  drawMessageBar(ctx, garden);
  if (view.screen === SCREEN_PLAY) drawHandWithTool(ctx, garden, view.mouse, view.t, view.waterFx);
  if (view.screen === SCREEN_TITLE) drawTitleOverlay(ctx, garden, view.t);
  if (view.screen === SCREEN_OVER) drawSeasonOverlay(ctx, garden);
  if (view.help) drawHelpOverlay(ctx);
}
