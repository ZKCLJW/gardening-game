// The garden itself: fifteen soil plots and everything that happens to them — planting,
// watering, spraying, harvesting, the slow tick of growth while the soil is moist, the
// dawn rollover that dries beds, brings pests and advances the season calendar.
// Pure simulation: no drawing, no sound. render.js reads this state; main.js drives it.

import { CROPS, CROP_BY_ID, marketFavourite, sellPriceOn } from './crops.js';
import { SEASON_DAYS, rollForecast, weatherOn } from './weather.js';
import { makeRng } from './random.js';

export const COLS = 5;
export const ROWS = 3;
export const PLOT_COUNT = COLS * ROWS;

/** Seconds of daylight in one in-game day. */
export const DAY_SECONDS = 55;
/** Energy the gardener wakes with; every hand action spends some. */
export const ENERGY_MAX = 100;
export const ENERGY_COST = { plant: 6, water: 4, spray: 5, harvest: 5, clear: 6 };
/** Coins of lifetime earnings that win the season. */
export const GOAL_COINS = 300;
/** Moisture at or above this lets a crop grow; below it the crop waits, thirsty. */
export const GROW_WET = 30;

export const TOOL_SEED = 'seed';
export const TOOL_WATER = 'water';
export const TOOL_SPRAY = 'spray';
export const TOOL_HARVEST = 'harvest';
export const TOOLS = [TOOL_SEED, TOOL_WATER, TOOL_SPRAY, TOOL_HARVEST];

function emptyPlot() {
  return {
    cropId: null,
    growth: 0, // mornings of growth banked, fractional: stage = min(4, floor(growth))
    moisture: 55,
    health: 100,
    pest: false,
    dryDays: 0,
    justPlanted: 0, // seconds since planting, for the little pop animation
  };
}

/**
 * Growth stage 0..4 of a plot (4 = ready to harvest); -1 for bare soil. Growth is
 * banked in days (a crop is ripe at growth == its days), so the stage is the crop's
 * own schedule stretched over the four visible steps.
 */
export function stageOf(plot) {
  if (plot.cropId === null) return -1;
  const days = CROP_BY_ID[plot.cropId].days;
  return Math.min(4, Math.floor((plot.growth / days) * 4 + 1e-9));
}

export class Garden {
  constructor(seed) {
    this.rng = makeRng(seed);
    this.forecast = rollForecast(this.rng);
    this.plots = Array.from({ length: PLOT_COUNT }, emptyPlot);
    this.day = 1;
    this.dayClock = 0; // seconds into the current day
    this.coins = 30;
    this.earned = 0; // lifetime coins from selling produce
    this.harvested = 0; // lifetime produce picked
    this.energy = ENERGY_MAX;
    this.tool = TOOL_SEED;
    this.selectedSeed = CROPS[0].id;
    this.seeds = Object.fromEntries(CROPS.map((crop) => [crop.id, crop.startSeeds]));
    this.basket = Object.fromEntries(CROPS.map((crop) => [crop.id, 0]));
    this.message = 'Spring is here. Pick a seed, click a bed, and grow!';
    this.seasonDone = false;
    this.raining = false;
    this.flash = null; // { text, t } floating feedback over the beds
  }

  weatherToday() {
    return weatherOn(this.forecast, this.day);
  }

  favouriteToday() {
    return marketFavourite(this.day);
  }

  plotAt(index) {
    return this.plots[index];
  }

  canAffordEnergy(action) {
    return this.energy >= ENERGY_COST[action];
  }

  spendEnergy(action) {
    this.energy = Math.max(0, this.energy - ENERGY_COST[action]);
  }

  say(text) {
    this.message = text;
  }

  /** Plant the selected seed in a bare plot. Returns a result word for sound/feedback. */
  plant(index) {
    const plot = this.plots[index];
    if (plot.cropId !== null) return 'busy';
    if (this.seeds[this.selectedSeed] <= 0) {
      this.say(`No ${CROP_BY_ID[this.selectedSeed].name} seeds left — buy more on the seed shelf.`);
      return 'noseed';
    }
    if (!this.canAffordEnergy('plant')) return 'tired';
    this.spendEnergy('plant');
    this.seeds[this.selectedSeed] -= 1;
    plot.cropId = this.selectedSeed;
    plot.growth = 0;
    plot.health = 100;
    plot.pest = false;
    plot.dryDays = 0;
    plot.justPlanted = 0.45;
    this.say(`${CROP_BY_ID[plot.cropId].name} planted. Keep its soil moist!`);
    return 'planted';
  }

  /** Tip the watering can over a plot: +38 moisture, and it washes off light pests. */
  water(index) {
    const plot = this.plots[index];
    if (!this.canAffordEnergy('water')) return 'tired';
    this.spendEnergy('water');
    plot.moisture = Math.min(100, plot.moisture + 38);
    if (plot.cropId !== null) this.say('Watered. The soil drinks deep.');
    return 'watered';
  }

  /** Mist a plot with the pest spray: clears aphids, costs a little crop vigour if healthy. */
  spray(index) {
    const plot = this.plots[index];
    if (plot.cropId === null) return 'empty';
    if (!plot.pest) {
      this.say('No pests there — save the mist for the aphids.');
      return 'nopest';
    }
    if (!this.canAffordEnergy('spray')) return 'tired';
    this.spendEnergy('spray');
    plot.pest = false;
    this.say('Aphids misted away. The leaves can breathe again.');
    return 'sprayed';
  }

  /** Pick a ready crop into the basket, or clear a withered one back to bare soil. */
  harvest(index) {
    const plot = this.plots[index];
    if (plot.cropId === null) return 'empty';
    if (plot.health <= 0) {
      if (!this.canAffordEnergy('clear')) return 'tired';
      this.spendEnergy('clear');
      this.resetPlot(plot);
      this.say('Cleared the withered stems. Fresh soil, fresh start.');
      return 'cleared';
    }
    if (stageOf(plot) < 4) {
      this.say(`Not ready yet — ${CROP_BY_ID[plot.cropId].name} is still growing.`);
      return 'unripe';
    }
    if (!this.canAffordEnergy('harvest')) return 'tired';
    this.spendEnergy('harvest');
    const crop = CROP_BY_ID[plot.cropId];
    this.basket[crop.id] += crop.yield;
    this.harvested += crop.yield;
    this.resetPlot(plot);
    this.say(`Harvested ${crop.yield} × ${crop.name}! Sell them from the basket.`);
    return 'harvested';
  }

  resetPlot(plot) {
    const moisture = plot.moisture;
    Object.assign(plot, emptyPlot());
    plot.moisture = moisture;
  }

  /** Buy one seed of a crop with coins. */
  buySeed(cropId) {
    const crop = CROP_BY_ID[cropId];
    if (this.coins < crop.seedCost) {
      this.say(`Not enough coins for ${crop.name} seed (${crop.seedCost}c).`);
      return 'poor';
    }
    this.coins -= crop.seedCost;
    this.seeds[cropId] += 1;
    this.say(`Bought 1 × ${crop.name} seed.`);
    return 'bought';
  }

  /** Sell everything in the basket at today's prices. Returns coins gained. */
  sellBasket() {
    let gained = 0;
    let items = 0;
    for (const crop of CROPS) {
      const count = this.basket[crop.id];
      if (count > 0) {
        gained += count * sellPriceOn(crop.id, this.day);
        items += count;
        this.basket[crop.id] = 0;
      }
    }
    if (items === 0) {
      this.say('The basket is empty — harvest something ripe first.');
      return 0;
    }
    this.coins += gained;
    this.earned += gained;
    this.say(`Sold ${items} produce for ${gained} coins at the market stall!`);
    return gained;
  }

  basketCount() {
    return CROPS.reduce((sum, crop) => sum + this.basket[crop.id], 0);
  }

  /**
   * Advance real time. Growth ticks while the sun is up: a watered crop banks growth
   * through the day (a full watered day is worth about 0.55 of a growth morning, the
   * rest comes at dawn), rain soaks the beds, and pests nibble health away.
   */
  update(dt) {
    this.dayClock += dt;
    const weather = this.weatherToday();
    this.raining = weather.rain > 0 && this.dayClock > 2;
    if (this.flash) {
      this.flash.t -= dt;
      if (this.flash.t <= 0) this.flash = null;
    }
    for (const plot of this.plots) {
      if (plot.justPlanted > 0) plot.justPlanted = Math.max(0, plot.justPlanted - dt);
      if (this.raining) plot.moisture = Math.min(100, plot.moisture + weather.rain * dt * 0.06);
      if (plot.cropId === null) continue;
      if (plot.moisture >= GROW_WET && plot.health > 0) {
        const crop = CROP_BY_ID[plot.cropId];
        plot.growth = Math.min(crop.days, plot.growth + (dt / DAY_SECONDS) * 0.55);
      }
      if (plot.pest) plot.health = Math.max(0, plot.health - dt * 0.55);
    }
    if (this.dayClock >= DAY_SECONDS) this.dawn();
  }

  /** Sleep until morning: the day rolls over — drying, dawn growth, pests, weather. */
  dawn() {
    const endingWeather = this.weatherToday();
    this.day += 1;
    this.dayClock = 0;
    this.energy = ENERGY_MAX;
    let readyCount = 0;
    for (const plot of this.plots) {
      // Overnight drying: yesterday's weather and the crop's thirst both drink.
      const thirst = plot.cropId === null ? 12 : CROP_BY_ID[plot.cropId].thirst;
      plot.moisture = Math.max(0, Math.min(100, plot.moisture - endingWeather.drying - thirst * 0.4 + endingWeather.rain * 0.5));
      if (plot.cropId === null) continue;
      if (plot.moisture >= GROW_WET) {
        plot.growth = Math.min(CROP_BY_ID[plot.cropId].days, plot.growth + 0.45);
        plot.dryDays = 0;
      } else {
        plot.dryDays += 1;
        if (plot.dryDays >= 2) plot.health = Math.max(0, plot.health - 26);
      }
      if (plot.pest) plot.health = Math.max(0, plot.health - 14);
      // Aphids find lush, mature growth on warm dry mornings.
      if (!plot.pest && stageOf(plot) >= 2 && plot.health > 0 && this.rng.chance(0.13)) plot.pest = true;
      if (stageOf(plot) === 4 && plot.health > 0) readyCount += 1;
    }
    // A storm flattens one unlucky crop a stage.
    if (endingWeather.id === 'storm') {
      const grown = this.plots.filter((plot) => plot.cropId !== null && plot.growth > 1);
      if (grown.length > 0) {
        const victim = this.rng.pick(grown);
        victim.growth = Math.max(0.4, victim.growth - 0.8);
        victim.health = Math.max(10, victim.health - 18);
        this.say('The storm flattened a crop in the night!');
        return;
      }
    }
    if (this.day === SEASON_DAYS + 1 && !this.seasonDone) {
      this.seasonDone = true;
      this.say('The season is complete — see how your garden did!');
      return;
    }
    if (readyCount > 0) this.say(`Morning of day ${this.day}: ${readyCount} crop${readyCount > 1 ? 's are' : ' is'} ready to harvest!`);
    else if (this.weatherToday().rain > 0) this.say(`Morning of day ${this.day}: rain today — the beds will water themselves.`);
    else this.say(`Morning of day ${this.day}. The garden wakes up thirsty.`);
  }

  /** A plain snapshot for the debug handle and the smoke test. */
  snapshot() {
    return {
      day: this.day,
      coins: this.coins,
      earned: this.earned,
      harvested: this.harvested,
      energy: this.energy,
      tool: this.tool,
      selectedSeed: this.selectedSeed,
      seeds: { ...this.seeds },
      basket: { ...this.basket },
      seasonDone: this.seasonDone,
      plots: this.plots.map((plot) => ({
        crop: plot.cropId,
        stage: stageOf(plot),
        moisture: Math.round(plot.moisture),
        health: Math.round(plot.health),
        pest: plot.pest,
      })),
    };
  }
}
