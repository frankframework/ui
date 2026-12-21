/**
 * Number stepping shared by the Angular number field, slider and window splitter, so they step, clamp and snap
 * exactly like React Aria (ADR 0003). Ported from React Stately's number utilities (Apache 2.0, Adobe).
 */

/** Limits `value` to `min`…`max`. */
export function clamp(value: number, min = -Infinity, max = Infinity): number {
  return Math.min(Math.max(value, min), max);
}

/** Rounds away floating-point noise to the number of decimals in `step`. */
export function roundToStepPrecision(value: number, step: number): number {
  let precision = 0;
  const text = step.toString();
  const exponent = text.toLowerCase().indexOf('e-');
  if (exponent > 0) precision = Math.abs(Math.floor(Math.log10(Math.abs(step)))) + exponent;
  else {
    const point = text.indexOf('.');
    if (point >= 0) precision = text.length - point;
  }
  if (precision === 0) return value;
  const pow = Math.pow(10, precision);
  return Math.round(value * pow) / pow;
}

/** The nearest value on the grid `min + n × step`, within `min`…`max`. */
export function snapValueToStep(value: number, min: number | undefined, max: number | undefined, step: number): number {
  const low = Number(min);
  const high = Number(max);
  const remainder = (value - (isNaN(low) ? 0 : low)) % step;
  let snapped = roundToStepPrecision(
    Math.abs(remainder) * 2 >= step ? value + Math.sign(remainder) * (step - Math.abs(remainder)) : value - remainder,
    step,
  );
  if (!isNaN(low)) {
    if (snapped < low) snapped = low;
    else if (!isNaN(high) && snapped > high)
      snapped = low + Math.floor(roundToStepPrecision((high - low) / step, step)) * step;
  } else if (!isNaN(high) && snapped > high) {
    snapped = Math.floor(roundToStepPrecision(high / step, step)) * step;
  }
  return roundToStepPrecision(snapped, step);
}

/** `a + b` or `a - b` without floating-point noise: 0.1 + 0.2 is 0.3. */
export function addDecimal(operator: '+' | '-', a: number, b: number): number {
  let result = operator === '+' ? a + b : a - b;
  if (a % 1 !== 0 || b % 1 !== 0) {
    const decimals = (n: number) => n.toString().split('.')[1]?.length ?? 0;
    const multiplier = Math.pow(10, Math.max(decimals(a), decimals(b)));
    const x = Math.round(a * multiplier);
    const y = Math.round(b * multiplier);
    result = (operator === '+' ? x + y : x - y) / multiplier;
  }
  return result;
}

/**
 * One step up or down from `value`, as React Aria's number field: first onto the grid, if that moves in the right
 * direction, else a whole step. From an empty field (`NaN`) the first step lands on `start` (the minimum going up,
 * the maximum going down), or on 0.
 */
export function stepValue(
  value: number,
  operator: '+' | '-',
  step: number,
  min: number | undefined,
  max: number | undefined,
): number {
  if (isNaN(value)) {
    const start = operator === '+' ? min : max;
    return snapValueToStep(start === undefined || isNaN(start) ? 0 : start, min, max, step);
  }
  const snapped = snapValueToStep(value, min, max, step);
  if ((operator === '+' && snapped > value) || (operator === '-' && snapped < value)) return snapped;
  return snapValueToStep(addDecimal(operator, value, step), min, max, step);
}

/** Whether a step up (`+`) or down (`-`) from `value` would change it. */
export function canStep(
  value: number,
  operator: '+' | '-',
  step: number,
  min: number | undefined,
  max: number | undefined,
): boolean {
  if (isNaN(value)) return true;
  const limit = operator === '+' ? max : min;
  if (limit === undefined || isNaN(limit)) return true;
  const snapped = snapValueToStep(value, min, max, step);
  return operator === '+'
    ? snapped > value || addDecimal('+', value, step) <= limit
    : snapped < value || addDecimal('-', value, step) >= limit;
}
