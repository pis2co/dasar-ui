import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const groups = ['Data models', 'Value types', 'Config', 'Theme tokens'];

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? files(file) : [file];
  });
}

function description(node) {
  return (node.jsDoc ?? []).map((doc) => ts.getTextOfJSDocComment(doc.comment) ?? '').join('\n');
}

function literal(node) {
  return ts.isLiteralTypeNode(node) ? node.getText() : undefined;
}

export function buildModels(root) {
  const overrides = JSON.parse(readFileSync(path.join(root, 'scripts/docs-models.examples.json'), 'utf8'));
  const declarations = new Map();
  for (const file of files(path.join(root, 'projects/dasar-ui/src/lib')).sort()) {
    if (!file.endsWith('.ts') || file.endsWith('.spec.ts') || path.basename(file) === 'api-surface.fixture.ts') continue;
    const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
    for (const node of source.statements) {
      if (!(ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node))) continue;
      if (!node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)) continue;
      declarations.set(node.name.text, { node, file });
    }
  }

  function fields(node) {
    return node.members.filter((member) => ts.isPropertySignature(member) || ts.isMethodSignature(member));
  }

  function exampleType(type, name, depth) {
    if (!type) return 'null';
    if (ts.isParenthesizedTypeNode(type)) return exampleType(type.type, name, depth);
    if (ts.isUnionTypeNode(type)) {
      const first = type.types.find((member) => literal(member) !== undefined) ?? type.types[0];
      return exampleType(first, name, depth);
    }
    if (literal(type) !== undefined) return literal(type);
    if (type.kind === ts.SyntaxKind.StringKeyword) {
      return JSON.stringify(['label', 'title', 'name', 'id', 'key'].includes(name) ? 'Example' : name || 'Example');
    }
    if (type.kind === ts.SyntaxKind.NumberKeyword) return '0';
    if (type.kind === ts.SyntaxKind.BooleanKeyword) return 'true';
    if (ts.isArrayTypeNode(type)) return `[${exampleType(type.elementType, name, depth)}]`;
    if (ts.isFunctionTypeNode(type)) return '() => {}';
    if (ts.isTypeReferenceNode(type)) {
      const reference = type.typeName.getText();
      if ((reference === 'Array' || reference === 'ReadonlyArray') && type.typeArguments?.[0]) {
        return `[${exampleType(type.typeArguments[0], name, depth)}]`;
      }
      if (depth < 1 && declarations.has(reference)) return exampleModel(reference, depth + 1);
    }
    return 'null';
  }

  function exampleModel(name, depth = 0) {
    if (Object.hasOwn(overrides, name)) return overrides[name];
    const { node } = declarations.get(name);
    if (ts.isTypeAliasDeclaration(node)) return exampleType(ts.isUnionTypeNode(node.type) ? node.type.types[0] : node.type, name, depth);
    let optional = 0;
    const entries = fields(node).filter((member) => !member.questionToken || optional++ < 4).map((member) => {
      const key = member.name.getText();
      const value = ts.isMethodSignature(member) ? '() => {}' : exampleType(member.type, key, depth);
      return `  ${key}: ${value.replaceAll('\n', '\n  ')}`;
    });
    return entries.length ? `{\n${entries.join(',\n')}\n}` : '{}';
  }

  const usage = new Map();
  const pages = path.join(root, 'projects/documentation/src/app/pages');
  for (const entry of readdirSync(pages, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    for (const file of readdirSync(path.join(pages, entry.name))) {
      if (!file.endsWith('.page.ts')) continue;
      const source = ts.createSourceFile(file, readFileSync(path.join(pages, entry.name, file), 'utf8'), ts.ScriptTarget.Latest, true);
      function visit(node) {
        if (ts.isPropertyAssignment(node) && node.name.getText(source).replace(/^['"]|['"]$/g, '') === 'type' &&
            (ts.isStringLiteral(node.initializer) || ts.isNoSubstitutionTemplateLiteral(node.initializer))) {
          for (const token of node.initializer.text.match(/\b[A-Za-z_$][\w$]*\b/g) ?? []) {
            if (!usage.has(token)) usage.set(token, new Set());
            usage.get(token).add(entry.name);
          }
        }
        ts.forEachChild(node, visit);
      }
      visit(source);
    }
  }

  const models = [...declarations].map(([name, { node, file }]) => {
    const isInterface = ts.isInterfaceDeclaration(node);
    const source = path.relative(root, file).split(path.sep).join('/');
    return {
      name,
      kind: isInterface ? 'interface' : 'type',
      group: name.startsWith('DasarTheme') ? 'Theme tokens' : name.endsWith('Config') ? 'Config' : isInterface ? 'Data models' : 'Value types',
      component: source.match(/\/components\/dasar-([^/]+)\//)?.[1] ?? 'core',
      source,
      description: description(node),
      definition: node.getText().trim(),
      fields: isInterface ? node.members.map((member) => ({
        name: member.name?.getText() ?? `[${member.parameters?.map((parameter) => parameter.getText()).join(', ') ?? ''}]`,
        type: ts.isMethodSignature(member) ? `(${member.parameters.map((parameter) => parameter.getText()).join(', ')}) => ${member.type?.getText() ?? 'void'}` : member.type?.getText() ?? 'unknown',
        optional: !!member.questionToken,
        description: description(member),
      })) : [],
      members: !isInterface && ts.isUnionTypeNode(node.type) ? node.type.types.map(literal).filter((value) => value !== undefined) : [],
      example: exampleModel(name),
      usedBy: [...(usage.get(name) ?? [])].sort(),
    };
  }).sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group) || a.name.localeCompare(b.name));

  const modelsText = JSON.stringify(models, (_key, value) =>
    typeof value === 'string' ? value.replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '') : value, 2);

  return `// Generated by scripts/docs-content.mjs; do not edit.
export type DocModelKind = 'interface' | 'type';
export interface DocModelField { name: string; type: string; optional: boolean; description: string }
export interface DocModel {
  name: string;
  kind: DocModelKind;
  group: string;
  component: string;
  source: string;
  description: string;
  definition: string;
  fields: DocModelField[];
  members: string[];
  example: string;
  usedBy: string[];
}
export const DOC_MODELS: DocModel[] = ${modelsText};
export const DOC_MODEL_GROUPS: string[] = ${JSON.stringify(groups)};
export function getDocModel(name: string): DocModel | undefined {
  return DOC_MODELS.find((model) => model.name === name);
}
`;
}
