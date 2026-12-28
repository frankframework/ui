// Checks that a story has the same controls and the same starting values in both frameworks. Read from the source: a
// built Storybook does not list them. compose.mjs runs this after its own check of the names of the stories.
import { readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';

/** Controls that differ on purpose: `Group/Component › control`. */
const exceptions = new Set([
  'App shell/App logo › size', // a number in React, text in an Angular attribute
  'Feedback/Toast › closable', // in React there is a close button when there is an `onClose`
  'Menus & dialogs/Popover › aria-label', // `popoverLabel` on the trigger in Angular
]);

/** Text goes in as `children` in React; an Angular story needs a name for it. */
const textName = new Set(['label', 'message', 'content', 'tooltip']);

/** What the user changes on the page: an Angular story holds it, a React one leaves it to the component. */
const state = new Set(['value', 'checked', 'page', 'open', 'defaultOpen']);

const plain = (node) => node.getText().replace(/^['"]|['"]$/g, '');

function property(object, name) {
  const found = object?.properties?.find((item) => item.name && plain(item.name) === name);
  return found?.initializer && unwrap(found.initializer);
}

/** The object of `{ … } satisfies Meta` or `{ … } as Meta`. */
function unwrap(node) {
  return ts.isSatisfiesExpression(node) || ts.isAsExpression(node) ? unwrap(node.expression) : node;
}

/** Per component the names of its controls, and per starting value its text. */
function read(folder, prefix) {
  const components = new Map();
  for (const file of readdirSync(folder).filter((name) => /\.stories\.tsx?$/.test(name))) {
    const source = ts.createSourceFile(
      file,
      readFileSync(new URL(file, folder), 'utf8'),
      ts.ScriptTarget.Latest,
      true,
      file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
    );
    for (const statement of source.statements.filter(ts.isVariableStatement))
      for (const { initializer } of statement.declarationList.declarations) {
        const meta = initializer && unwrap(initializer);
        const title = meta && ts.isObjectLiteralExpression(meta) && property(meta, 'title');
        if (!title) continue;
        const names = (object) =>
          (object?.properties ?? []).filter((item) => item.name).map((item) => plain(item.name));
        const args = property(meta, 'args');
        const hidden = names(property(meta, 'argTypes')).filter(
          (name) =>
            property(property(property(meta, 'argTypes'), name), 'control')?.kind === ts.SyntaxKind.FalseKeyword,
        );
        components.set(plain(title).slice(prefix.length), {
          controls: names(property(meta, 'argTypes')).filter((name) => !hidden.includes(name)),
          values: new Map(names(args).map((name) => [name, property(args, name)?.getText().replace(/\s+/g, ' ')])),
        });
      }
  }
  return components;
}

export function checkControls() {
  const react = read(new URL('../storybook-react/src/stories/', import.meta.url), 'React/');
  const angular = read(new URL('../storybook-angular/src/stories/', import.meta.url), '');
  const problems = [];
  for (const [title, ours] of react) {
    const other = angular.get(title);
    if (!other) continue;
    const add = (name, text) => exceptions.has(`${title} › ${name}`) || problems.push(`${title} › ${name}: ${text}`);
    const same = (controls, name) =>
      controls.includes(name) ||
      state.has(name) ||
      (name === 'children' ? controls.some((control) => textName.has(control)) : false) ||
      (textName.has(name) && controls.some((control) => control === 'children' || textName.has(control)));
    for (const name of ours.controls) if (!same(other.controls, name)) add(name, 'control only in React');
    for (const name of other.controls) if (!same(ours.controls, name)) add(name, 'control only in Angular');
    for (const [name, value] of ours.values)
      if (other.controls.includes(name) && other.values.get(name) !== value)
        add(name, `starts as ${value} in React and ${other.values.get(name)} in Angular`);
  }
  const count = [...react.values()].flatMap(({ controls }) => controls).length;
  if (count < 100) throw new Error(`Only ${count} controls found: did the stories change?`);
  return { count, problems };
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const { count, problems } = checkControls();
  for (const problem of problems) console.error(problem);
  console.log(`${count} controls compared, ${problems.length} different.`);
  process.exitCode = problems.length ? 1 : 0;
}
