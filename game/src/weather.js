// The season's weather: a 14-day forecast rolled once from the garden's seed, so the
// calendar strip can honestly show what is coming and the player can plan watering
// around the rain. Weather is read by garden.js at dawn and by render.js for the sky.

export const SEASON_DAYS = 14;

export const WEATHERS = {
  sun: { id: 'sun', name: 'Sunny', drying: 16, rain: 0 },
  cloud: { id: 'cloud', name: 'Cloudy', drying: 8, rain: 0 },
  rain: { id: 'rain', name: 'Rain', drying: 0, rain: 55 },
  storm: { id: 'storm', name: 'Storm', drying: 4, rain: 70 },
};

/**
 * Roll the whole season's forecast. Spring in the Hollow trends kind: the first two days
 * are always fair, rain is common enough to matter, and no two storms touch.
 */
export function rollForecast(rng) {
  const days = [];
  for (let day = 1; day <= SEASON_DAYS; day += 1) {
    if (day <= 2) {
      days.push(WEATHERS.sun);
      continue;
    }
    const roll = rng.next();
    let weather = WEATHERS.sun;
    if (roll >= 0.86 && days[day - 2] !== WEATHERS.storm) weather = WEATHERS.storm;
    else if (roll >= 0.58) weather = WEATHERS.rain;
    else if (roll >= 0.34) weather = WEATHERS.cloud;
    days.push(weather);
  }
  return days;
}

/** The weather of a 1-based day; days past the season stay gentle and sunny. */
export function weatherOn(forecast, day) {
  if (day >= 1 && day <= forecast.length) return forecast[day - 1];
  return WEATHERS.sun;
}
