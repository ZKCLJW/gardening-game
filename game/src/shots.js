// Fixed scenes behind ?shot=<name>&seed=<n>, so the entry's screenshots are real renders
// of the game's own code, identical on every run: each scene plants a garden by hand —
// crops at several stages, soil at several moistures, a basket with produce in it — then
// hands render.js the exact frame. The scenes are the game at its most complete: beds
// full, the watering can in hand, seed and harvest inventories stocked, calendar showing.

import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { WEATHERS } from './weather.js';
import { plotRect } from './layout.js';

/** Put a crop in a plot at an exact growth/moisture/health, as if played to that point. */
function plantAt(garden, index, cropId, growth, moisture, extra = {}) {
  const plot = garden.plots[index];
  plot.cropId = cropId;
  plot.growth = growth;
  plot.moisture = moisture;
  plot.health = extra.health ?? 100;
  plot.pest = extra.pest ?? false;
  plot.dryDays = 0;
  plot.justPlanted = 0;
}

/** A hand position over the middle of a plot, where the gardener is working. */
function handOver(index, dx = 30, dy = 46) {
  const rect = plotRect(index);
  return { x: rect.x + rect.w / 2 + dx, y: rect.y + dy, inside: true };
}

/**
 * Stage the named scene on `garden` (already constructed with the scene's seed) and
 * return the view pieces main.js needs: the screen to show and where the hand rests.
 */
export function stageShot(name, garden) {
  if (name === 'title') {
    // A lush garden behind the title card: every stage on show at once.
    plantAt(garden, 0, 'quickpea', 2, 70);
    plantAt(garden, 1, 'solato', 3, 62);
    plantAt(garden, 2, 'mooncarrot', 4, 80);
    plantAt(garden, 3, 'ambermaize', 5, 58);
    plantAt(garden, 4, 'dewmellon', 6, 74);
    plantAt(garden, 6, 'solato', 1, 66);
    plantAt(garden, 7, 'quickpea', 0.4, 84);
    plantAt(garden, 11, 'ambermaize', 2.4, 60);
    garden.day = 5;
    garden.dayClock = 18;
    return { screen: SCREEN_TITLE, mouse: { x: -100, y: -100, inside: false } };
  }
  if (name === 'rain') {
    // Day 8, raining: the beds drink on their own, but aphids have found the solatos
    // and the spray bottle is in hand. The calendar shows the wet week plainly.
    garden.day = 8;
    garden.dayClock = 22;
    garden.forecast[7] = WEATHERS.rain; // this scene's day 8 is a wet one
    garden.raining = true;
    garden.coins = 96;
    garden.earned = 132;
    garden.energy = 74;
    garden.tool = 'spray';
    plantAt(garden, 0, 'solato', 3, 96, { pest: true });
    plantAt(garden, 1, 'mooncarrot', 4, 92);
    plantAt(garden, 2, 'quickpea', 1.2, 88);
    plantAt(garden, 3, 'dewmellon', 2.8, 79);
    plantAt(garden, 5, 'solato', 2.1, 90, { pest: true });
    plantAt(garden, 6, 'ambermaize', 5, 85);
    plantAt(garden, 7, 'quickpea', 2, 94);
    plantAt(garden, 8, 'mooncarrot', 0.5, 82);
    plantAt(garden, 10, 'dewmellon', 6, 77);
    plantAt(garden, 12, 'ambermaize', 1.4, 86);
    plantAt(garden, 4, 'dewmellon', 4.6, 83);
    plantAt(garden, 9, 'quickpea', 0.9, 90);
    plantAt(garden, 11, 'solato', 1.8, 87);
    plantAt(garden, 13, 'mooncarrot', 2.6, 80);
    plantAt(garden, 14, 'ambermaize', 3.2, 84);
    garden.seeds = { quickpea: 2, solato: 1, mooncarrot: 3, ambermaize: 1, dewmellon: 1 };
    garden.basket = { quickpea: 4, solato: 2, mooncarrot: 0, ambermaize: 0, dewmellon: 0 };
    garden.say('Rain today — but aphids on the Solatos! Mist them away (tool 3).');
    return { screen: SCREEN_PLAY, mouse: handOver(0, 44, 40) };
  }
  if (name === 'harvest') {
    // Day 11, harvest morning: a wall of ripe crops, basket tool in hand, the basket
    // already half sold once — coins and the goal bar tell the season's story.
    garden.day = 11;
    garden.dayClock = 12;
    garden.coins = 148;
    garden.earned = 236;
    garden.harvested = 26;
    garden.energy = 88;
    garden.tool = 'harvest';
    plantAt(garden, 0, 'dewmellon', 6, 72);
    plantAt(garden, 1, 'solato', 3, 68);
    plantAt(garden, 2, 'ambermaize', 5, 64);
    plantAt(garden, 3, 'quickpea', 2, 76);
    plantAt(garden, 4, 'mooncarrot', 4, 70);
    plantAt(garden, 5, 'solato', 1.6, 58);
    plantAt(garden, 6, 'quickpea', 2, 81);
    plantAt(garden, 7, 'dewmellon', 3.4, 66);
    plantAt(garden, 9, 'mooncarrot', 4, 73);
    plantAt(garden, 10, 'ambermaize', 2.2, 61);
    plantAt(garden, 11, 'solato', 3, 69);
    plantAt(garden, 13, 'quickpea', 0.6, 84);
    plantAt(garden, 12, 'solato', 2.4, 66);
    garden.seeds = { quickpea: 3, solato: 2, mooncarrot: 1, ambermaize: 2, dewmellon: 0 };
    garden.basket = { quickpea: 6, solato: 4, mooncarrot: 2, ambermaize: 0, dewmellon: 1 };
    garden.say('Harvest morning! Quickpea is today’s market favourite — fill the basket!');
    return { screen: SCREEN_PLAY, mouse: handOver(0, 26, 52) };
  }
  if (name === 'over') {
    // The season-end card over a garden that earned its rest.
    garden.day = 15;
    garden.seasonDone = true;
    garden.earned = 342;
    garden.coins = 187;
    garden.harvested = 41;
    plantAt(garden, 1, 'solato', 3, 60);
    plantAt(garden, 3, 'ambermaize', 5, 55);
    plantAt(garden, 7, 'dewmellon', 6, 70);
    plantAt(garden, 8, 'mooncarrot', 4, 66);
    plantAt(garden, 0, 'quickpea', 2, 66);
    plantAt(garden, 2, 'mooncarrot', 4, 62);
    plantAt(garden, 5, 'solato', 1.8, 58);
    plantAt(garden, 10, 'dewmellon', 6, 72);
    plantAt(garden, 12, 'ambermaize', 5, 64);
    plantAt(garden, 13, 'quickpea', 1.2, 69);
    garden.say('The season is complete — see how your garden did!');
    return { screen: SCREEN_OVER, mouse: { x: -100, y: -100, inside: false } };
  }
  // Default scene 'garden' — the cover. Day 6, mid-morning: beds at every stage from
  // fresh seed to ready, the watering can in hand mid-pour over a thirsty maize, the
  // seed shelf and a stocked basket beside the calendar.
  garden.day = 6;
  garden.dayClock = 16;
  garden.coins = 64;
  garden.earned = 58;
  garden.harvested = 9;
  garden.energy = 82;
  garden.tool = 'water';
  plantAt(garden, 0, 'quickpea', 2, 78);
  plantAt(garden, 1, 'solato', 1.1, 64);
  plantAt(garden, 2, 'mooncarrot', 4, 71);
  plantAt(garden, 3, 'solato', 3, 57);
  plantAt(garden, 4, 'dewmellon', 0.3, 88);
  plantAt(garden, 5, 'ambermaize', 2.6, 24);
  plantAt(garden, 6, 'quickpea', 0.8, 69);
  plantAt(garden, 7, 'mooncarrot', 2.2, 52, { pest: true });
  plantAt(garden, 8, 'solato', 0.2, 92);
  plantAt(garden, 10, 'ambermaize', 5, 63);
  plantAt(garden, 11, 'dewmellon', 3.8, 74);
  plantAt(garden, 12, 'quickpea', 1.5, 81);
  plantAt(garden, 13, 'mooncarrot', 0.9, 67);
  garden.seeds = { quickpea: 2, solato: 3, mooncarrot: 2, ambermaize: 1, dewmellon: 1 };
  garden.basket = { quickpea: 4, solato: 2, mooncarrot: 0, ambermaize: 0, dewmellon: 0 };
  garden.say('The Amber Maize is thirsty — the watering can is already in your hand.');
  const mouse = handOver(5, 42, 48);
  return { screen: SCREEN_PLAY, mouse, waterFx: { t0: -0.25 } };
}
