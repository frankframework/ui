/**
 * The colours for charts, as CSS variables that follow the theme. For chart libraries that draw SVG, or your own marks:
 * `<path stroke={chartColors[0]} />`. Libraries that draw on a canvas need `readChartColors`.
 *
 * Give the colours to the series from the first on, and keep the colour of a series when another is filtered out. More
 * than six series: put the smallest together as "Other" (`chartOther`), or make more charts. Name every series in words
 * as well (a legend or a label), and show the same numbers in a table.
 */
export const chartColors: readonly string[] = [1, 2, 3, 4, 5, 6].map((n) => `var(--ff-color-chart-${n})`);

/** "Other", and series that are only there for context. */
export const chartOther = 'var(--ff-color-chart-other)';

/** One colour from little to much, for values in steps: a heat map, or groups with an order. */
export const chartScale: readonly string[] = [1, 2, 3, 4].map((n) => `var(--ff-color-chart-scale-${n})`);

export interface ChartColors {
  colors: string[];
  other: string;
  scale: string[];
}

/**
 * The same colours as plain values (`#4f46e5`) in the current theme, for libraries that draw on a canvas and do not know
 * CSS variables. Read them again when the theme changes (`useTheme`, `FfTheme`). Only in the browser.
 *
 * @param element An element in the chart's theme. Default: the page.
 */
export function readChartColors(element: Element = document.documentElement): ChartColors {
  const style = getComputedStyle(element);
  const read = (color: string) => style.getPropertyValue(color.slice('var('.length, -1)).trim();
  return { colors: chartColors.map(read), other: read(chartOther), scale: chartScale.map(read) };
}
