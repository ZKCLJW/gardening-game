// The crop catalogue of Sunpatch Hollow: five original crops, each on its own schedule.
// A crop earns its keep on a different clock — Quickpeas pay fast and small, Dewmelons are
// slow, thirsty and rich — so what to plant is a real choice against the 14-day season and
// the market favourite of the day. All names, colours and numbers are this game's own.
//
// days:    mornings of growth needed to reach the ready stage (stage 4).
// thirst:  moisture points the soil loses per sunny day while this crop drinks.
// seedCost / sellPrice: coins. yield: produce per harvest.

export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Maturing', 'Ready!'];

export const CROPS = [
  {
    id: 'quickpea',
    name: 'Quickpea',
    blurb: 'Ready in 2 days. Small pay, never thirsty.',
    days: 2,
    thirst: 22,
    seedCost: 4,
    sellPrice: 9,
    yield: 2,
    startSeeds: 4,
    leaf: '#57a639',
    fruit: '#8ed94f',
    flower: '#f4f0ff',
  },
  {
    id: 'solato',
    name: 'Solato',
    blurb: 'Sun tomato. Steady 3-day earner.',
    days: 3,
    thirst: 30,
    seedCost: 7,
    sellPrice: 16,
    yield: 2,
    startSeeds: 3,
    leaf: '#3f8f3a',
    fruit: '#e8492f',
    flower: '#ffd94d',
  },
  {
    id: 'mooncarrot',
    name: 'Mooncarrot',
    blurb: 'Pale roots, 4 days. Loves a wet bed.',
    days: 4,
    thirst: 26,
    seedCost: 6,
    sellPrice: 21,
    yield: 2,
    startSeeds: 3,
    leaf: '#4da34e',
    fruit: '#f2e7c9',
    flower: '#cfd8ff',
  },
  {
    id: 'ambermaize',
    name: 'Amber Maize',
    blurb: 'Tall gold cobs. 5 patient days.',
    days: 5,
    thirst: 34,
    seedCost: 10,
    sellPrice: 31,
    yield: 2,
    startSeeds: 2,
    leaf: '#6fae3f',
    fruit: '#f5b921',
    flower: '#e8d189',
  },
  {
    id: 'dewmellon',
    name: 'Dewmelon',
    blurb: 'Crystal melon. 6 days, drinks deeply, pays rich.',
    days: 6,
    thirst: 40,
    seedCost: 16,
    sellPrice: 66,
    yield: 1,
    startSeeds: 2,
    leaf: '#2f7d4f',
    fruit: '#7fe3c0',
    flower: '#ffb7d9',
  },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((crop) => [crop.id, crop]));

/** The market favourite rotates daily through the catalogue; it sells for 1.5x. */
export function marketFavourite(day) {
  return CROPS[(day - 1) % CROPS.length];
}

/** Coins one unit of `cropId` fetches on `day`, favourite bonus included. */
export function sellPriceOn(cropId, day) {
  const crop = CROP_BY_ID[cropId];
  const favourite = marketFavourite(day).id === cropId;
  return Math.round(crop.sellPrice * (favourite ? 1.5 : 1));
}
