/** Seasonality as a design token, not as content. Nov–Mar = winter (default). */
export type Era = 'winter' | 'summer';

export function eraForDate(d = new Date()): Era {
  const m = d.getMonth(); // 0 = Jan
  return m >= 10 || m <= 2 ? 'winter' : 'summer';
}
