// No imports, so that `node --test` can load this file directly.

export type Unit = 'ms' | 'requests';

const round = (value: number, digits: number) => Number(value.toPrecision(digits));

/** 237 -> "237 ms", 11000 -> "11 s", 1 request -> "1 request". */
export const formatValue = (value: number, unit: Unit) => {
  if (unit === 'requests') return `${value} ${value === 1 ? 'request' : 'requests'}`;
  if (value >= 1000) return `${round(value / 1000, 2).toLocaleString('en-US')} s`;
  return `${round(value, 3)} ms`;
};

/** What the reader gains, in words. A result that got worse says so. */
export const describeChange = (before: number, after: number, unit: Unit) => {
  if (unit === 'requests') {
    if (before === after) return 'No change';
    return after < before ? `${before - after} fewer` : `${after - before} more`;
  }
  const faster = after <= before;
  const ratio = faster ? before / after : after / before;
  // Closer than this, two medians are within the spread of their own runs.
  if (ratio < 1.1) return 'No change';
  return `${round(ratio, 2).toLocaleString('en-US')}× ${faster ? 'faster' : 'slower'}`;
};
