/// <reference types="node" />
import { readFileSync, readdirSync } from 'node:fs';
import * as ts from 'typescript';
import { TestBed } from '@angular/core/testing';
import { DasarButton } from './components/dasar-button/dasar-button';
import { DASAR_THEME_PROVIDER } from './components/dasar-theme-provider/dasar-theme-provider';
import { DasarThemeService } from './services/theme.service';
import { resolveThemeDefault } from './utils/common';
import { apiSurface } from './api-surface.fixture';

// Fixed baseline from the inventory, confirmed against source and compiler exports
// These checks preserve names, not type assignability, slot context or rendering behaviour
// Text scanning cannot prove directive host support, dynamic class values or CSS cascade
// Interpolated class prefixes are recorded as patterns, not every possible runtime class
// Theme variable values belong to the separate variable guard
const root = 'projects/dasar-ui/src';
const read = (file: string) => readFileSync(file, 'utf8');
const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(`${dir}/${entry.name}`) : [`${dir}/${entry.name}`],
  );
const text = (node: any): string =>
  node ? (ts.isStringLiteralLike(node) ? node.text : node.getText()) : '';
const prop = (node: any, name: string): any =>
  node?.properties?.find((item: any) => text(item.name) === name)?.initializer;
const visit = (node: ts.Node, fn: (node: any) => void): void => {
  fn(node);
  ts.forEachChild(node, (child) => visit(child, fn));
};

function collectSurface(): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  const add = (group: string, ...parts: string[]) => {
    (result[group] ??= []).push(parts.join(' :: '));
  };
  const files = walk(`${root}/lib`).filter((file) => !/\.(spec|fixture)\.ts$/.test(file));
  const program = ts.createProgram([`${root}/public-api.ts`], {
    target: ts.ScriptTarget.Latest,
    module: ts.ModuleKind.Preserve,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    skipLibCheck: true,
    experimentalDecorators: true,
  });
  const checker = program.getTypeChecker();
  const entry = program.getSourceFile(`${root}/public-api.ts`)!;
  const module = checker.getSymbolAtLocation(entry)!;
  checker.getExportsOfModule(module).forEach((symbol) => add('exports', symbol.name));

  function template(source: string, owner: string): void {
    const clean = source.replace(/<!--[\s\S]*?-->/g, '');
    for (const match of clean.matchAll(/<ng-content\b([^>]*?)>/g)) {
      add('slots', owner, /\bselect\s*=\s*["']([^"']*)["']/.exec(match[1])?.[1] || 'default');
    }
    for (const match of clean.matchAll(
      /<([a-zA-Z][\w-]*)((?:\s+[^\s=<>"'/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*\/?>/g,
    )) {
      const attributes = new Map(
        [...match[2].matchAll(/([^\s=<>"'/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g)].map((item) => [
          item[1],
          item[2] ?? item[3] ?? '',
        ]),
      );
      const value = attributes.get('class') ?? '';
      value
        .replace(/\{\{[\s\S]*?\}\}/g, ' ')
        .split(/\s+/)
        .filter(Boolean)
        .filter((item) => !item.endsWith('-'))
        .forEach((item) => add('classes', owner, item));
      for (const part of value.matchAll(/([\w-]+-)\{\{/g)) add('classes', owner, `${part[1]}*`);
      for (const key of attributes.keys())
        if (key.startsWith('[class.')) add('classes', owner, key.slice(7, -1));
    }
  }

  for (const file of files) {
    const owner = file.replace(/\/[^/]+$/, '');
    if (file.endsWith('.html')) template(read(file), owner);
    if (file.endsWith('.scss') && /\/(components|directives)\//.test(file)) {
      const css = read(file)
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/^\s*\/\/.*$/gm, '');
      for (const match of css.matchAll(/\.((?:dasar|asar)-[\w-]+)/g))
        add('classes', owner, match[1]);
    }
    if (!file.endsWith('.ts')) continue;
    const sf = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true);
    visit(sf, (node) => {
      if (
        (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) &&
        /Config$/.test(node.name.text)
      ) {
        const compiled = program.getSourceFile(file);
        const declaration = compiled?.statements.find(
          (item: any) => item.name?.text === node.name.text,
        );
        if (declaration)
          checker
            .getPropertiesOfType(checker.getTypeAtLocation(declaration))
            .forEach((key) => add('configs', node.name.text, key.name));
      }
      if (
        ts.isVariableDeclaration(node) &&
        /Map$/.test(text(node.name)) &&
        ts.isObjectLiteralExpression(node.initializer ?? sf)
      ) {
        for (const item of (node.initializer as ts.ObjectLiteralExpression).properties) {
          if (ts.isPropertyAssignment(item))
            add('themes', text(node.name), text(item.name), text(item.initializer));
        }
      }
      if (ts.isCallExpression(node) && text(node.expression) === 'resolveThemeDefault') {
        let member: any = node.parent;
        while (
          member &&
          !ts.isPropertyDeclaration(member) &&
          !ts.isGetAccessorDeclaration(member) &&
          !ts.isMethodDeclaration(member)
        )
          member = member.parent;
        add(
          'defaults',
          owner,
          text(member?.name),
          text(node.arguments[0]),
          text(node.arguments[1]),
        );
      }
      if (!ts.isClassDeclaration(node)) return;
      const name = text(node.name);
      const decorators = ts.getDecorators(node) ?? [];
      for (const decorator of decorators) {
        if (!ts.isCallExpression(decorator.expression)) continue;
        const kind = text(decorator.expression.expression);
        if (!['Component', 'Directive'].includes(kind)) continue;
        const meta = decorator.expression.arguments[0];
        add('selectors', name, kind, text(prop(meta, 'selector')) || 'none');
        if (prop(meta, 'template')) template(text(prop(meta, 'template')), owner);
        const hosts = prop(meta, 'hostDirectives');
        for (const host of hosts?.elements ?? []) {
          const directive = text(prop(host, 'directive') ?? host);
          add('hostDirectives', name, directive);
          for (const key of ['inputs', 'outputs']) {
            for (const forwarded of prop(host, key)?.elements ?? [])
              add('forwarded', name, directive, key, text(forwarded));
          }
        }
      }
      for (const member of node.members) {
        const memberName = text(member.name);
        for (const decorator of ts.canHaveDecorators(member)
          ? (ts.getDecorators(member) ?? [])
          : []) {
          if (!ts.isCallExpression(decorator.expression)) continue;
          const kind = text(decorator.expression.expression);
          if (!['Input', 'Output'].includes(kind)) continue;
          const option = decorator.expression.arguments[0];
          const alias =
            option && ts.isStringLiteralLike(option) ? option.text : text(prop(option, 'alias'));
          add(kind === 'Input' ? 'inputs' : 'outputs', name, alias || memberName);
        }
        const init = ts.isPropertyDeclaration(member) ? member.initializer : undefined;
        if (init && ts.isCallExpression(init)) {
          const kind = text(init.expression).replace('.required', '');
          if (!['input', 'model', 'output'].includes(kind)) continue;
          const alias =
            text(
              prop(
                init.arguments.find((option) => prop(option, 'alias')),
                'alias',
              ),
            ) || memberName;
          add(kind === 'output' ? 'outputs' : 'inputs', name, alias);
          if (kind === 'model') add('outputs', name, `${alias}Change`);
        }
      }
    });
  }
  return Object.fromEntries(
    Object.entries(result).map(([key, values]) => [key, [...new Set(values)].sort()]),
  );
}

describe('recorded public API compatibility', () => {
  const actual = collectSurface();
  for (const [group, expected] of Object.entries(apiSurface)) {
    if (group === 'priority') continue;
    it(`keeps every recorded ${group} item and permits additions`, () => {
      const available = new Set(actual[group] ?? []);
      const missing = expected.filter((item) => !available.has(item));
      expect(missing, `Missing or renamed ${group}: ${missing.join(', ')}`).toEqual([]);
    });
  }
});

describe('recorded default resolution priority', () => {
  for (const [index, label] of [
    'provider component',
    'service component',
    'provider common',
    'service common',
    'fallback',
  ].entries()) {
    it(`uses ${label} when higher priorities are absent`, () => {
      const values = apiSurface['priority'];
      const value = (position: number) => (position >= index ? values[position] : undefined);
      const provider = {
        componentConfig: { button: { size: value(0) }, common: { size: value(2) } },
      };
      const service = {
        rawThemeVariable: () => ({
          components: { button: { size: value(1) }, common: { size: value(3) } },
        }),
      };
      expect(
        resolveThemeDefault('button', 'size', values[4], provider as any, service as any),
      ).toBe(values[index]);
    });
  }
  for (const value of [false, 0, '', null]) {
    it(`keeps a defined component value ${JSON.stringify(value)}`, () => {
      const provider = { componentConfig: { button: { size: value } } };
      expect(resolveThemeDefault('button', 'size', 'fallback', provider as any, null)).toBe(value);
    });
  }
  it('uses the fallback without a provider or service', () => {
    expect(resolveThemeDefault('button', 'size', 'fallback', null, null)).toBe(
      apiSurface['priority'][4],
    );
  });
  it('lets an explicit component input replace every configured default', async () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DASAR_THEME_PROVIDER,
          useValue: { componentConfig: { button: { size: 'xl' }, common: { size: 'lg' } } },
        },
        {
          provide: DasarThemeService,
          useValue: {
            rawThemeVariable: () => ({
              components: { button: { size: 'sm' }, common: { size: 'md' } },
            }),
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(DasarButton);
    expect(fixture.componentInstance.size).toBe('xl');
    fixture.componentRef.setInput('size', 'xs');
    await fixture.whenStable();
    expect(fixture.componentInstance.size).toBe('xs');
  });
});
