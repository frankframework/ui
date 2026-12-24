import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { chartColors, chartOther, chartScale } from '@frankframework/ui-react';
import tokens from '@frankframework/ui-styles/tokens.css?raw';

/**
 * Blocks for the Tokens page. `sb-unstyled` keeps Storybook's docs styles (text sizes) off them.
 *
 * The colours are read from tokens.css, so the page lists every token there is. Each colour shows in both
 * themes: a [data-theme] attribute on any element switches the tokens inside it.
 */

/** The `--ff-color-*` names declared in the block that starts with `selector`. */
function colourNames(selector: string): string[] {
  const start = tokens.indexOf(selector);
  const block = tokens.slice(start, tokens.indexOf('}', start));
  return [...block.matchAll(/(--ff-color-[\w-]+):/g)].map((match) => match[1]!);
}

/** Groups names by the part after `--ff-color-`, like `bg` or `status`. */
function groupBy(names: string[], depth: number): Map<string, string[]> {
  const groups = new Map<string, string[]>();
  for (const name of names) {
    const key = name.replace('--ff-color-', '').split('-').slice(0, depth).join('-');
    groups.set(key, [...(groups.get(key) ?? []), name]);
  }
  return groups;
}

/** Shows the value of a CSS property of the element next to it, as the browser computes it. */
function Computed({ property, children }: { property: string; children: (value: string) => ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState('');
  useLayoutEffect(() => {
    const target = ref.current?.previousElementSibling;
    if (target) setValue(getComputedStyle(target).getPropertyValue(property));
  }, [property]);
  return (
    <span ref={ref} className="font-mono text-mono-small text-muted">
      {children(value)}
    </span>
  );
}

function Swatch({ name, theme }: { name: string; theme: 'light' | 'dark' }) {
  return (
    <div data-theme={theme} className="flex items-center gap-2 bg-canvas px-3 py-2 text-primary">
      <span className="size-6 shrink-0 rounded-sm border border-default" style={{ background: `var(${name})` }} />
      <Computed property="background-color">{(value) => value}</Computed>
    </div>
  );
}

/** The colours by role, in light and dark. */
export function SemanticColours() {
  const groups = groupBy(colourNames(':root, [data-theme="light"]'), 1);
  return (
    <div className="sb-unstyled flex flex-col gap-6">
      {[...groups].map(([group, names]) => (
        <section key={group} className="flex flex-col gap-1">
          <h3 className="text-title-card text-primary">{group}</h3>
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] overflow-hidden rounded-lg border border-default">
            <span className="bg-subtle px-3 py-1 text-body-small-strong">Token</span>
            <span className="bg-subtle px-3 py-1 text-body-small-strong">Light</span>
            <span className="bg-subtle px-3 py-1 text-body-small-strong">Dark</span>
            {names.map((name) => (
              <div key={name} className="contents">
                <code className="self-center px-3 font-mono text-mono-small">{name}</code>
                <Swatch name={name} theme="light" />
                <Swatch name={name} theme="dark" />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/** The colours for charts, in both themes. */
export function ChartColours() {
  const names = [...chartColors, chartOther, ...chartScale].map((color) => color.slice('var('.length, -1));
  return (
    <div className="sb-unstyled grid grid-cols-3 overflow-hidden rounded-lg border border-default">
      {names.map((name) => (
        <div key={name} className="contents">
          <code className="self-center px-3 font-mono text-mono-small">{name}</code>
          <Swatch name={name} theme="light" />
          <Swatch name={name} theme="dark" />
        </div>
      ))}
    </div>
  );
}

/** The palette the roles point to. Apps use the roles, not these. */
export function Palette() {
  const names = colourNames(':root {').filter((name) => /-\d+$|-default$|-pressed$/.test(name));
  const groups = groupBy(names, 1);
  return (
    <div className="sb-unstyled flex flex-col gap-3">
      {[...groups].map(([group, colours]) => (
        <div key={group} className="flex items-center gap-2">
          <span className="w-24 shrink-0 text-body-small text-secondary">{group}</span>
          <div className="flex flex-wrap gap-1">
            {colours.map((name) => (
              <span
                key={name}
                title={name}
                className="size-8 rounded-sm border border-default"
                style={{ background: `var(${name})` }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// Full class names, so Tailwind generates them.
const textStyles = [
  ['text-title-page', 'Page title'],
  ['text-title-section', 'Section title'],
  ['text-title-card', 'Card title'],
  ['text-body', 'Body'],
  ['text-body-strong', 'Body strong'],
  ['text-body-small', 'Body small'],
  ['text-body-small-strong', 'Body small strong'],
  ['text-label', 'Label'],
  ['text-mono', 'Mono 0123456789'],
  ['text-mono-small', 'Mono small 0123456789'],
] as const;

/** The text styles. Page title, body and small text grow with the density. */
export function Typography() {
  return (
    <div className="sb-unstyled flex flex-col rounded-lg border border-default bg-surface [&>*+*]:border-t [&>*+*]:border-default">
      {textStyles.map(([className, sample]) => (
        <div key={className} className="flex items-baseline gap-4 px-4 py-3">
          <code className="w-48 shrink-0 font-mono text-mono-small text-muted">{className}</code>
          <span className={`${className} ${className.includes('mono') ? 'font-mono' : ''} text-primary`}>{sample}</span>
          <Computed property="font-size">{(value) => value}</Computed>
        </div>
      ))}
    </div>
  );
}

const sizes = [
  ['h-control-sm', 'Control, small'],
  ['h-control-md', 'Control, medium'],
  ['h-control-lg', 'Control, large'],
  ['h-option', 'Menu and list row'],
  ['h-icon-sm', 'Icon, small'],
  ['h-icon-md', 'Icon, medium'],
  ['h-icon-lg', 'Icon, large'],
  ['h-section', 'Section gap'],
] as const;

/** Named sizes. They follow the density; the rest of the spacing is Tailwind's 4px scale. */
export function Sizes() {
  return (
    <div className="sb-unstyled flex flex-col gap-2">
      {sizes.map(([className, label]) => (
        <div key={className} className="flex items-center gap-4">
          <code className="w-32 shrink-0 font-mono text-mono-small text-muted">{className}</code>
          <span className={`${className} w-3 shrink-0 rounded-sm bg-action`} />
          <Computed property="height">{(value) => `${value} · ${label}`}</Computed>
        </div>
      ))}
    </div>
  );
}

const radii = ['rounded-sm', 'rounded-md', 'rounded-lg', 'rounded-full'] as const;
const shadows = ['shadow-overlay', 'shadow-hover'] as const;

/** Corner radii (controls are `md`, cards `lg`) and the two shadows. */
export function Shapes() {
  return (
    <div className="sb-unstyled flex flex-wrap gap-6">
      {radii.map((className) => (
        <div key={className} className="flex flex-col items-center gap-2">
          <span className={`${className} size-16 border border-strong bg-surface`} />
          <code className="font-mono text-mono-small text-muted">{className}</code>
        </div>
      ))}
      {shadows.map((className) => (
        <div key={className} className="flex flex-col items-center gap-2">
          <span className={`${className} size-16 rounded-lg bg-surface`} />
          <code className="font-mono text-mono-small text-muted">{className}</code>
        </div>
      ))}
    </div>
  );
}
