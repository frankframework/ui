// Writes the inputs and outputs of every component to .storybook/api.json, for the tables on the docs pages. They are
// read from the built types, so the text is the one an app sees in its editor. Run after the packages are built.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const types = fileURLToPath(
  new URL('../../../packages/angular/dist/types/frankframework-ui-angular.d.ts', import.meta.url),
);
const program = ts.createProgram([types], { noEmit: true, skipLibCheck: true, moduleResolution: 100, module: 99 });
const checker = program.getTypeChecker();
const source = checker.getSymbolAtLocation(program.getSourceFile(types));

/** Type parameters that say what an input takes: `InputSignalWithTransform<boolean, unknown>` → boolean. */
const kinds = {
  InputSignal: 'inputs',
  InputSignalWithTransform: 'inputs',
  ModelSignal: 'inputs',
  OutputEmitterRef: 'outputs',
};

/** What Angular knows of an input: its public name (`hostClass` is `class` for an app) and whether it is required. */
function inputDetails(type) {
  const details = new Map();
  for (const declaration of [type, ...(type.getBaseTypes?.() ?? [])].flatMap((t) => t.symbol?.declarations ?? []))
    for (const member of declaration.members ?? []) {
      const name = member.name?.getText();
      if (name !== 'ɵcmp' && name !== 'ɵdir') continue;
      const inputs = member.type.typeArguments?.[3];
      const plain = (node) => node.getText().replace(/['"]/g, '');
      for (const input of inputs?.members ?? [])
        details.set(
          plain(input.name),
          Object.fromEntries((input.type.members ?? []).map((field) => [plain(field.name), plain(field.type)])),
        );
    }
  return details;
}

const api = {};
for (const exported of checker.getExportsOfModule(source)) {
  if (!exported.name.startsWith('Ff') || !(exported.flags & ts.SymbolFlags.Class)) continue;
  const type = checker.getDeclaredTypeOfSymbol(exported);
  const details = inputDetails(type);
  const rows = [];
  for (const property of type.getProperties()) {
    const declaration = property.valueDeclaration;
    if (
      !declaration ||
      ts.getCombinedModifierFlags(declaration) & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected)
    )
      continue;
    const propertyType = checker.getTypeOfSymbol(property);
    const kind = kinds[propertyType.symbol?.name ?? propertyType.aliasSymbol?.name];
    if (!kind) continue;
    const [value] = checker.getTypeArguments(propertyType);
    const text = ts.displayPartsToString(property.getDocumentationComment(checker)).replaceAll('\n', ' ');
    const [, byDefault] = /Default: ([^.]+(?:\.\S[^.]*)*)\./.exec(text) ?? [];
    rows.push({
      name: details.get(property.name)?.alias ?? property.name,
      required: details.get(property.name)?.required === 'true',
      kind,
      type: checker.typeToString(value, undefined, ts.TypeFormatFlags.NoTruncation),
      twoWay: propertyType.symbol?.name === 'ModelSignal',
      text,
      default: byDefault?.replaceAll('`', ''),
    });
  }
  if (rows.length) api[exported.name] = rows;
}

const count = Object.values(api).flat().length;
if (Object.keys(api).length < 80 || count < 250) throw new Error(`Only ${count} inputs found: did the types change?`);
writeFileSync(new URL('../.storybook/api.json', import.meta.url), JSON.stringify(api, null, 1));
console.log(`API tables: ${count} inputs and outputs of ${Object.keys(api).length} components.`);
