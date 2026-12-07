/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { compileString } from 'sass';

interface FoundRule {
  selector: string;
  style: CSSStyleDeclaration;
}

const collectRules = (): FoundRule[] => {
  const found: FoundRule[] = [];
  const visit = (rules: CSSRuleList): void => {
    for (const rule of Array.from(rules)) {
      const groupRule = rule as CSSGroupingRule;
      if (groupRule.cssRules && typeof (rule as CSSStyleRule).selectorText !== 'string') {
        visit(groupRule.cssRules);
        continue;
      }
      const styleRule = rule as CSSStyleRule;
      if (typeof styleRule.selectorText === 'string' && styleRule.style) {
        found.push({ selector: styleRule.selectorText, style: styleRule.style });
      }
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    visit(rules);
  }
  return found;
};

const isDesignScoped = (selector: string): boolean =>
  /data-dasar-design\s*=\s*['"]?on/.test(selector);

const compact = (value: string): string => value.replace(/\s+/g, '').trim();

const heights = [
  ['xs', '1.5rem'],
  ['sm', '1.75rem'],
  ['md', '2.1875rem'],
  ['lg', '2.625rem'],
  ['xl', '3.0625rem'],
] as const;

describe('C1 control height tokens', () => {
  let themeStyle: HTMLStyleElement;

  beforeAll(() => {
    // Match the existing token specs because the test target has no global styles
    themeStyle = document.createElement('style');
    themeStyle.textContent = compileString(
      readFileSync('projects/dasar-ui/src/lib/styles/theme.scss', 'utf8'),
    ).css;
    document.head.appendChild(themeStyle);
  });

  afterAll(() => {
    themeStyle.remove();
  });

  const tokenRule = (size: string): FoundRule | undefined =>
    collectRules().find(
      (rule) =>
        compact(rule.selector).replace(/['"]/g, '') === ':where([data-dasar-design=on])' &&
        rule.style.getPropertyValue(`--dasar-ds-control-height-${size}`) !== '',
    );

  for (const [size, height] of heights) {
    it(`defines the ${size} control height as ${height} with the design on`, () => {
      const rule = tokenRule(size);
      expect(rule, `C1 declares the ${size} height in the design marker rule`).toBeDefined();
      expect(
        compact(rule?.style.getPropertyValue(`--dasar-ds-control-height-${size}`) ?? ''),
        `C1 fixes the ${size} control height at ${height}`,
      ).toBe(height);
    });
  }

  it('uses no calc for a control height token', () => {
    for (const [size] of heights) {
      const rule = tokenRule(size);
      expect(rule, `C1 declares the ${size} height in the design marker rule`).toBeDefined();
      expect(
        compact(rule?.style.getPropertyValue(`--dasar-ds-control-height-${size}`) ?? ''),
        `C1 uses no calc for the ${size} control height`,
      ).not.toContain('calc(');
    }
  });

  it('scopes the control height tokens to the design marker', () => {
    for (const [size] of heights) {
      const rule = tokenRule(size);
      expect(rule, `C1 declares the ${size} height in the design marker rule`).toBeDefined();
      expect(isDesignScoped(rule?.selector ?? ''), `C1 scopes the ${size} height`).toBe(true);
    }
    const unscoped = collectRules().filter(
      (rule) =>
        !isDesignScoped(rule.selector) &&
        Array.from(rule.style).some((name) => name.startsWith('--dasar-ds-control-height-')),
    );
    expect(unscoped, 'C1 declares no control height tokens without the design marker').toEqual([]);
  });
});
