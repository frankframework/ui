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
    // The whole page: menus, modals and toasts render outside the story's own element.
    return await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  } catch (error) {
    if (attempt >= 5 || !String(error).includes('Axe is already running')) throw error;
    await page.waitForTimeout(500 * attempt);
    return analyze(page, attempt + 1);
  }
}

/** Stories that show an overlay after a click on their first button, and what then shows. */
const overlays: [title: RegExp, role: 'dialog' | 'alertdialog' | 'menu' | 'listbox' | 'alert'][] = [
  [/\/Modal: Default$/, 'dialog'],
  [/\/Drawer: Default$/, 'dialog'],
  [/\/Modal: Destructive$/, 'alertdialog'],
  [/\/Popover: Default$/, 'dialog'],
  [/\/Dropdown menu: Default$/, 'menu'],
  [/\/Dropdown menu: With Submenu$/, 'menu'],
  [/\/Dropdown menu: Checkable$/, 'menu'],
  [/\/Select: Default$/, 'listbox'],
  [/\/Combobox: Default$/, 'listbox'],
  [/\/Multi-select: Default$/, 'listbox'],
  [/\/Date picker: Default$/, 'dialog'],
  [/\/Date range picker: Default$/, 'dialog'],
];

async function openStory(page: Page, folder: string, id: string, theme: string): Promise<void> {
  await page.goto(`/${folder}iframe.html?id=${id}&viewMode=story&globals=theme:${theme}`);
  // Not a <template>: React Aria puts a hidden one first while it builds a collection.
  await page.locator('#storybook-root > :not(template)').first().waitFor();
  await page.evaluate(() => document.fonts.ready);
}

async function expectNoViolations(page: Page): Promise<void> {
  const { violations } = await analyze(page);
  const report = violations.map(
    (v) => `${v.id}: ${v.help}\n${v.nodes.map((n) => `  ${n.target.join(' ')}: ${n.failureSummary}`).join('\n')}`,
  );
  expect(report, report.join('\n\n')).toEqual([]);
}

for (const [framework, folder] of Object.entries(frameworks)) {
  for (const theme of ['light', 'dark']) {
    test.describe(`${framework}, ${theme}`, () => {
      for (const story of stories(folder)) {
        test(`${story.title} › ${story.name}`, async ({ page }) => {
          await openStory(page, folder, story.id, theme);
          await expectNoViolations(page);
        });
      }

      for (const [title, role] of overlays) {
        test(`open: ${title.source}`, async ({ page }) => {
          const story = stories(folder).find((entry) => title.test(`${entry.title}: ${entry.name}`));
          expect(story, 'the story was renamed').toBeDefined();
          await openStory(page, folder, story!.id, theme);
          const button = page.locator('#storybook-root').locator('button, [role=combobox]:not(input)').first();
          await expect(async () => {
            await button.click({ timeout: 1000 });
            await expect(page.getByRole(role).first()).toBeVisible({ timeout: 1000 });
          }).toPass();
          // Opening animations change the contrast for a moment. Not `animation.finished`: it fails when one is cancelled.
          await page.waitForFunction(() => document.getAnimations().every(({ playState }) => playState !== 'running'));
          await expectNoViolations(page);
        });
      }
    });
  }
}
