import type { ReactNode } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { button } from '@frankframework/ui-styles/internal';
import { Card, Grid, Panel, Stack, StatusBadge, Tag } from '@frankframework/ui-react';

/**
 * Blocks for the Introduction page, made of the library's own components and theme classes. `sb-unstyled` keeps
 * Storybook's docs styles off them; `data-density="comfortable"` gives the larger controls and Poppins headings
 * the design uses for docs and landing pages.
 */

export function Hero() {
  return (
    <Panel data-density="comfortable" padding="lg" className="sb-unstyled mt-2 mb-8 text-primary">
      <Stack gap="lg" alignItems="start">
        <Stack direction="horizontal" gap="sm" wrap>
          <Tag tone="info">Angular</Tag>
          <Tag tone="info">React</Tag>
          <StatusBadge status="healthy" label="WCAG 2.1 AA" />
        </Stack>
        <h1 className="m-0 font-heading text-title-page">Frank!Framework UI</h1>
        <p className="m-0 max-w-xl text-body text-secondary">
          One design, two native implementations, styled identically from one shared set of styles.
        </p>
        <Stack direction="horizontal" gap="md" wrap>
          <a className={button()} href="?path=/docs/docs-getting-started--docs" target="_top">
            Get started <ArrowRight />
          </a>
          <a
            className={button({ variant: 'secondary' })}
            href="https://github.com/frankframework/ui"
            target="_blank"
            rel="noreferrer"
          >
            <BookOpen /> Source on GitHub
          </a>
        </Stack>
      </Stack>
    </Panel>
  );
}

export function Features({ children }: { children: ReactNode }) {
  return (
    <Grid columns={2} className="sb-unstyled mb-8">
      {children}
    </Grid>
  );
}

export function Feature({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card title={title}>
      <p className="m-0 text-body text-secondary">{children}</p>
    </Card>
  );
}
