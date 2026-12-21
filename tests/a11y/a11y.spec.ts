import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

interface Entry {
  id: string;
  title: string;
  name: string;
  type: string;
}

/** The stories of one built Storybook (React at the root, Angular in /angular). */
function stories(folder: string): Entry[] {
  const file = new URL(`../../apps/storybook-react/dist/${folder}index.json`, import.meta.url);
  const { entries } = JSON.parse(readFileSync(file, 'utf8')) as { entries: Record<string, Entry> };
  return Object.values(entries).filter((entry) => entry.type === 'story');
}

const frameworks = { react: '', angular: 'angular/' };

/**
 * Storybook's accessibility panel runs axe in the same page when a story loads; a second run at that moment
 * fails with "Axe is already running". Then wait and try again.
 */
async function analyze(page: Page, attempt = 1): ReturnType<AxeBuilder['analyze']> {
  try {
    return await new AxeBuilder({ page })
      .include('#storybook-root')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
  } catch (error) {
    if (attempt >= 5 || !String(error).includes('Axe is already running')) throw error;
    await page.waitForTimeout(500 * attempt);
    return analyze(page, attempt + 1);
  }
}

for (const [framework, folder] of Object.entries(frameworks)) {
  for (const theme of ['light', 'dark']) {
    test.describe(`${framework}, ${theme}`, () => {
      for (const story of stories(folder)) {
        test(`${story.title} › ${story.name}`, async ({ page }) => {
          await page.goto(`/${folder}iframe.html?id=${story.id}&viewMode=story&globals=theme:${theme}`);
          // Not a <template>: React Aria puts a hidden one first while it builds a collection.
          await page.locator('#storybook-root > :not(template)').first().waitFor();
          await page.evaluate(() => document.fonts.ready);
          const { violations } = await analyze(page);
          const report = violations.map(
            (v) =>
              `${v.id}: ${v.help}\n${v.nodes.map((n) => `  ${n.target.join(' ')}: ${n.failureSummary}`).join('\n')}`,
          );
          expect(report, report.join('\n\n')).toEqual([]);
        });
      }
    });
  }
}
