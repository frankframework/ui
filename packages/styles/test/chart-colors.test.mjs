// Run with `pnpm test` (after `pnpm build`). Computes whether the chart colours can be told apart, also with colour
// blindness: distances in OKLab x100, colour blindness simulated after Machado, Oliveira and Fernandes (2009).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { chartColors, chartOther, chartScale, readChartColors } from '../dist/index.js';

const read = (file) => readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8').replace(/\/\*.*?\*\//gs, '');
const declarations = (css) =>
  Object.fromEntries([...css.matchAll(/(--ff-color-[\w-]+):\s*([^;]+);/g)].map((m) => m.slice(1)));
const palette = declarations(read('tokens.css').split('}')[0]);
const [light, dark] = read('chart.css').split("[data-theme='dark']").map(declarations);
const themes = {
  light: { values: light, surfaces: [palette['--ff-color-neutral-0'], palette['--ff-color-neutral-50']] },
  dark: {
    values: { ...light, ...dark },
    surfaces: [palette['--ff-color-neutral-900'], palette['--ff-color-neutral-950']],
  },
};
const nameOf = (color) => color.slice(4, -1);
const hex = (values, color) => {
  const value = values[nameOf(color)];
  return value.startsWith('#') ? value : palette[nameOf(value)];
};

const linear = (color) =>
  [1, 3, 5].map((i) => {
    const c = parseInt(color.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
const times = (matrix, v) => matrix.map((row) => row.reduce((sum, m, i) => sum + m * v[i], 0));
const oklab = (rgb) =>
  times(
    [
      [0.2104542553, 0.793617785, -0.0040720468],
      [1.9779984951, -2.428592205, 0.4505937099],
      [0.0259040371, 0.7827717662, -0.808675766],
    ],
    times(
      [
        [0.4122214708, 0.5363325363, 0.0514459929],
        [0.2119034982, 0.6806995451, 0.1073969566],
        [0.0883024619, 0.2817188376, 0.6299787005],
      ],
      rgb,
    ).map(Math.cbrt),
  );
const vision = {
  normal: (rgb) => rgb,
  protan: (rgb) =>
    times(
      [
        [0.152286, 1.052583, -0.204868],
        [0.114503, 0.786281, 0.099216],
        [-0.003882, -0.048116, 1.051998],
      ],
      rgb,
    ),
  deutan: (rgb) =>
    times(
      [
        [0.367322, 0.860646, -0.227968],
        [0.280085, 0.672501, 0.047413],
        [-0.01182, 0.04294, 0.968881],
      ],
      rgb,
    ),
};
const seen = (color, kind) => oklab(vision[kind](linear(color)).map((c) => Math.min(1, Math.max(0, c))));
const distance = (a, b, kind) => 100 * Math.hypot(...seen(a, kind).map((v, i) => v - seen(b, kind)[i]));
const luminance = (color) => linear(color).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

for (const [theme, { values, surfaces }] of Object.entries(themes)) {
  const series = chartColors.map((color) => hex(values, color));

  test(`${theme}: series can be told apart, also with colour blindness`, () => {
    const pairs = [...series.slice(1).map((color, i) => [series[i], color]), [series[0], series[2]]];
    for (const [a, b] of pairs) {
      assert.ok(distance(a, b, 'normal') >= 15, `${a} and ${b}`);
      for (const kind of ['protan', 'deutan']) assert.ok(distance(a, b, kind) >= 8, `${a} and ${b}, ${kind}`);
    }
  });

  test(`${theme}: every series has contrast 3 with the page`, () => {
    for (const color of series)
      for (const surface of surfaces) assert.ok(contrast(color, surface) >= 3, `${color} on ${surface}`);
    for (const surface of surfaces) assert.ok(contrast(hex(values, chartOther), surface) >= 2.9);
  });

  test(`${theme}: the scale goes away from the page in visible steps`, () => {
    const steps = chartScale.map((color) => oklab(linear(hex(values, color)))[0]);
    const sign = theme === 'light' ? -1 : 1;
    steps.slice(1).forEach((step, i) => assert.ok(sign * (step - steps[i]) >= 0.06, `step ${i + 2}`));
    assert.ok(contrast(hex(values, chartScale[0]), surfaces[0]) >= 2);
  });
}

test('readChartColors gives the values of the element, for a canvas', (t) => {
  const element = {};
  globalThis.getComputedStyle = (of) => {
    assert.equal(of, element);
    return { getPropertyValue: (name) => ` ${name}` };
  };
  t.after(() => delete globalThis.getComputedStyle);
  const { colors, other, scale } = readChartColors(element);
  assert.deepEqual([colors.length, scale.length], [6, 4]);
  assert.deepEqual(
    [colors[0], other, scale[3]],
    ['--ff-color-chart-1', '--ff-color-chart-other', '--ff-color-chart-scale-4'],
  );
});
