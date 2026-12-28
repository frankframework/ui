// Puts the built Angular Storybook in the `angular` folder of the built React one, where the React
// Storybook's composition expects it (see .storybook/main.ts). Then checks that both have the same stories:
// the React titles are the Angular ones with `React/` in front, and the same controls (see
// apps/storybook-shared/README.md).
import { cpSync, readFileSync, rmSync } from 'node:fs';
import { checkControls } from '../../storybook-shared/check-controls.mjs';

const react = new URL('../dist/', import.meta.url);
const angular = new URL('../../storybook-angular/dist/', import.meta.url);

rmSync(new URL('angular', react), { recursive: true, force: true });
cpSync(angular, new URL('angular', react), { recursive: true });

function stories(dist, prefix = '') {
  const { entries } = JSON.parse(readFileSync(new URL('index.json', dist), 'utf8'));
  return new Set(
    Object.values(entries)
      .filter((entry) => entry.type === 'story' && entry.title.startsWith(prefix))
      .map((entry) => `${entry.title.slice(prefix.length)} › ${entry.name}`),
  );
}

const reactStories = stories(react, 'React/');
const angularStories = stories(angular);
const onlyReact = [...reactStories].filter((story) => !angularStories.has(story));
const onlyAngular = [...angularStories].filter((story) => !reactStories.has(story));

if (onlyReact.length || onlyAngular.length) {
  console.error('The Storybooks do not have the same stories.');
  for (const story of onlyReact) console.error(`  only in React:   ${story}`);
  for (const story of onlyAngular) console.error(`  only in Angular: ${story}`);
  process.exit(1);
}

const { count, problems } = checkControls();
if (problems.length) {
  console.error('The stories do not have the same controls (see apps/storybook-shared/check-controls.mjs).');
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
console.log(`Composed: ${reactStories.size} stories with ${count} controls in both frameworks.`);
