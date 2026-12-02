// Sunpatch Hollow — boot and game loop. Builds the garden, wires input intents to
// garden actions and their sounds, runs the day clock, and draws every frame through
// render.js. With ?shot=<scene>&seed=<n> it stages a fixed scene instead (the entry's
// screenshots), frozen at its best angle; window.__garden is a small debug handle the
// maker's smoke test drives to prove the game really plays.

import { Garden, TOOL_HARVEST, TOOL_SEED, TOOL_SPRAY, TOOL_WATER } from './garden.js';
import { CROPS } from './crops.js';
import { Input } from './input.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, draw } from './render.js';
import { SoundKit } from './audio.js';
import { stageShot } from './shots.js';
import { VIEW } from './layout.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? '20261201') || 20261201;

const garden = new Garden(shotName ? seed : (Date.now() % 2147483647) >>> 0);
const sound = new SoundKit();

let screen = SCREEN_TITLE;
let help = false;
let t = 0;
let waterFx = null;
let shotMouse = null;

if (shotName) {
  const staged = stageShot(shotName, garden);
  screen = staged.screen;
  shotMouse = staged.mouse;
  if (staged.waterFx) waterFx = { t0: 0 };
}

/** Map a pointer event to the fixed 1280x720 stage coordinates. */
function toStage(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

function announce() {
  if (status) status.textContent = garden.message;
}

function denyIf(result, okWords) {
  if (!okWords.includes(result)) sound.denied();
  return result;
}

const input = new Input(canvas, toStage, {
  onAnyGesture() {
    sound.unlock();
    let consumed = false;
    if (screen === SCREEN_TITLE) {
      screen = SCREEN_PLAY;
      garden.say('Pick a seed on the shelf, then click an empty bed to plant it.');
      sound.click();
      consumed = true;
    } else if (screen === SCREEN_OVER) {
      screen = SCREEN_PLAY;
      garden.say('A new endless season — the beds are yours.');
      sound.click();
      consumed = true;
    }
    if (help) {
      help = false;
      consumed = true;
    }
    announce();
    return consumed;
  },
  onPlot(index) {
    if (screen !== SCREEN_PLAY) return;
    if (garden.tool === TOOL_SEED) {
      if (denyIf(garden.plant(index), ['planted']) === 'planted') sound.plant();
    } else if (garden.tool === TOOL_WATER) {
      if (denyIf(garden.water(index), ['watered']) === 'watered') {
        sound.water();
        waterFx = { t0: t };
      }
    } else if (garden.tool === TOOL_SPRAY) {
      if (denyIf(garden.spray(index), ['sprayed']) === 'sprayed') sound.spray();
    } else if (garden.tool === TOOL_HARVEST) {
      const result = denyIf(garden.harvest(index), ['harvested', 'cleared']);
      if (result === 'harvested') sound.harvest();
      else if (result === 'cleared') sound.plant();
    }
    announce();
  },
  onTool(tool) {
    garden.tool = tool;
    sound.click();
    if (tool === TOOL_WATER) garden.say('Watering can in hand — click a bed to soak it.');
    else if (tool === TOOL_SPRAY) garden.say('Pest spray in hand — click an aphid-covered crop.');
    else if (tool === TOOL_HARVEST) garden.say('Basket in hand — click a Ready crop to pick it.');
    else garden.say('Seed pouch in hand — pick a crop on the shelf, click a bed.');
    announce();
  },
  onSeedRow(cropId) {
    garden.selectedSeed = cropId;
    garden.tool = TOOL_SEED;
    sound.click();
    garden.say(`${CROPS.find((c) => c.id === cropId).name} seeds in hand — click an empty bed.`);
    announce();
  },
  onCycleSeed() {
    const i = CROPS.findIndex((c) => c.id === garden.selectedSeed);
    garden.selectedSeed = CROPS[(i + 1) % CROPS.length].id;
    garden.tool = TOOL_SEED;
    sound.click();
    announce();
  },
  onBuySeed(cropId) {
    if (denyIf(garden.buySeed(cropId), ['bought']) === 'bought') sound.coin();
    announce();
  },
  onSell() {
    if (garden.sellBasket() > 0) sound.coin();
    else sound.denied();
    announce();
  },
  onSleep() {
    if (screen !== SCREEN_PLAY) return;
    const before = garden.day;
    garden.dawn();
    sound.sleep();
    if (garden.day !== before) setTimeout(() => sound.dawn(), 350);
    if (garden.seasonDone && garden.day === 15) screen = SCREEN_OVER;
    announce();
  },
  onSound() {
    sound.unlock();
    sound.toggleMute();
  },
  onHelp() {
    help = !help;
    sound.click();
  },
});

// Season-end reached by the day clock (not the sleep button) also shows the card.
let wasDone = false;

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  t += dt;
  if (!shotName && screen === SCREEN_PLAY && !help) {
    garden.update(dt);
    if (garden.seasonDone && !wasDone) {
      wasDone = true;
      screen = SCREEN_OVER;
    }
    if (!garden.seasonDone) wasDone = false;
  }
  if (shotName && waterFx) waterFx.t0 = t - 0.3; // keep the staged pour looping
  const mouse = shotMouse ?? input.mouse;
  draw(ctx, garden, {
    screen,
    mouse,
    hover: input.hoverPlot(),
    t,
    waterFx,
    muted: sound.muted,
    help,
  });
  if (shotName) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// The maker's handle: state snapshots plus the same intents the mouse sends, so a
// headless smoke test can plant, water, sleep and harvest for real.
window.__garden = {
  state: () => ({ screen, ...garden.snapshot() }),
  plant: (i) => garden.plant(i),
  water: (i) => garden.water(i),
  spray: (i) => garden.spray(i),
  harvest: (i) => garden.harvest(i),
  sleep: () => garden.dawn(),
  tick: (seconds) => {
    // Live through daylight in small steps, as the frame loop would.
    for (let s = 0; s < seconds; s += 0.05) garden.update(0.05);
  },
  sell: () => garden.sellBasket(),
  setTool: (tool) => {
    garden.tool = tool;
  },
  selectSeed: (id) => {
    garden.selectedSeed = id;
  },
};
