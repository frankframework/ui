import type { ComponentProps, CSSProperties, HTMLAttributes, ReactNode } from 'react';
import {
  container,
  divider,
  grid,
  pageSection,
  panel,
  stack,
  type ContainerSize,
  type DividerOrientation,
  type GridColumns,
  type LayoutBackground,
  type LayoutGap,
  type PanelPadding,
  type StackAlign,
  type StackDirection,
  type StackJustify,
} from '@frankframework/ui-styles/internal';

export type {
  ContainerSize,
  DividerOrientation,
  GridColumns,
  LayoutBackground,
  LayoutGap,
  PanelPadding,
  StackAlign,
  StackDirection,
  StackJustify,
};

/** The elements a layout box can render as. */
export type LayoutElement =
  'div' | 'section' | 'main' | 'article' | 'aside' | 'header' | 'footer' | 'nav' | 'ul' | 'ol';

interface LayoutProps extends HTMLAttributes<HTMLElement> {
  /** The element to render (default `div`). */
  as?: LayoutElement;
}

export interface ContainerProps extends LayoutProps {
  /** `narrow` (48rem, for text to read), `default` (80rem), `wide` (96rem) or `full`. */
  size?: ContainerSize;
}

/**
 * Centres the content with a maximum width and padding on the sides.
 *
 * ```tsx
 * <Container as="main">…</Container>
 * <Container as="article" size="narrow">…</Container>
 * ```
 */
export function Container({ as: Element = 'div', size, className, ...props }: ContainerProps) {
  return <Element {...props} className={container({ size, class: className })} />;
}

export interface StackProps extends LayoutProps {
  direction?: StackDirection;
  /** `none`, `xs` 4, `sm` 8, `md` 16, `lg` 24, `xl` 32, or `section` (24 or 40, by density). */
  gap?: LayoutGap;
  alignItems?: StackAlign;
  justifyContent?: StackJustify;
  wrap?: boolean;
}

/**
 * Children in a column (default) or a row, with a gap between them.
 *
 * ```tsx
 * <Stack gap="section">…</Stack>
 * <Stack direction="horizontal" gap="sm" alignItems="center" justifyContent="between" wrap>…</Stack>
 * ```
 */
export function Stack({
  as: Element = 'div',
  direction,
  gap,
  alignItems,
  justifyContent,
  wrap,
  className,
  ...props
}: StackProps) {
  const classes = stack({ direction, gap, align: alignItems, justify: justifyContent, wrap, class: className });
  return <Element {...props} className={classes} />;
}

export interface GridProps extends LayoutProps {
  columns?: GridColumns;
  gap?: LayoutGap;
  /** With `auto` columns: the narrowest a column may get (default 16rem). */
  minColumnWidth?: string;
}

/**
 * Children in columns: as many as fit (`auto`, the default), or 1, 2, 3, 4, 6 on a wide screen and
 * fewer on a narrow one. `12` is the page grid; children choose their width with `col-span-*`.
 *
 * ```tsx
 * <Grid>…cards…</Grid>
 * <Grid columns={3} gap="lg">…</Grid>
 * <Grid minColumnWidth="12rem">…</Grid>
 * ```
 */
export function Grid({ as: Element = 'div', columns, gap, minColumnWidth, className, style, ...props }: GridProps) {
  const styles = minColumnWidth ? ({ ...style, '--ff-grid-min': minColumnWidth } as CSSProperties) : style;
  return <Element {...props} className={grid({ columns, gap, class: className })} style={styles} />;
}

export interface PanelProps extends LayoutProps {
  /** `none`, `sm` 12, `md` 20 × 16, `lg` 24. */
  padding?: PanelPadding;
  background?: LayoutBackground;
}

/**
 * A bordered surface around content.
 *
 * ```tsx
 * <Panel>…</Panel>
 * <Panel padding="lg" background="subtle">…</Panel>
 * ```
 */
export function Panel({ as: Element = 'div', padding, background, className, ...props }: PanelProps) {
  return <Element {...props} className={panel({ padding, background, class: className })} />;
}

export interface DividerProps extends ComponentProps<'hr'> {
  orientation?: DividerOrientation;
}

/**
 * A line between content: across (default) or, in a row, upright.
 *
 * ```tsx
 * <Divider />
 * <Divider orientation="vertical" />
 * ```
 */
export function Divider({ orientation, className, ...props }: DividerProps) {
  return (
    <hr
      {...props}
      aria-orientation={orientation === 'vertical' ? 'vertical' : undefined}
      className={divider({ orientation, class: className })}
    />
  );
}

export interface PageSectionProps extends Omit<ComponentProps<'section'>, 'title'> {
  title?: string;
  /** Heading level of the title (2 … 6). Pick the one that fits the page's outline. Default: 2. */
  level?: number;
  description?: string;
  /** Buttons next to the title. */
  actions?: ReactNode;
  background?: LayoutBackground | 'none';
}

/**
 * A part of a page with an optional title (h2), description and actions. Put sections in
 * `<Stack gap="section">`. With a background the section gets room above and below; to run it
 * across the whole width, put it outside the Container and a Container inside it.
 *
 * ```tsx
 * <PageSection title="Environments" description="Where this application runs."
 *   actions={<Button variant="secondary">Add environment</Button>}>…</PageSection>
 * ```
 */
export function PageSection({
  title,
  level,
  description,
  actions,
  background,
  className,
  children,
  ...props
}: PageSectionProps) {
  const styles = pageSection({ background });
  return (
    <section {...props} className={styles.root({ class: className })}>
      {(title || description || actions) && (
        <div className={styles.header()}>
          {(title || description) && (
            <div className={styles.titles()}>
              {title && (
                <h2 aria-level={level} className={styles.title()}>
                  {title}
                </h2>
              )}
              {description && <p className={styles.description()}>{description}</p>}
            </div>
          )}
          {actions && <div className={styles.actions()}>{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
