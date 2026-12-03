import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarButton, DasarButtonComponent } from './dasar-button';
import { DasarIcon } from '../dasar-icon/dasar-icon';
import { DasarThemeService } from '../../services/theme.service';

/**
 * Contracts section 0a, the approved target method: one new inner element
 * `.dasar-button-content` holds the projected content and does the clipping.
 * With the design off it is `display: contents`, so the current layout, gap,
 * clipping and nowrap on the native button stay exactly as they are. With the
 * design on the native button stops clipping and the inner element takes over
 * centring, the gap, hidden overflow and the A7 wrapping.
 *
 * The behaviour guards in the last block protect what the structure change could
 * break: clicks, disabled, type, projection and form submission.
 */

@Component({
  selector: 'test-button-projected-host',
  standalone: true,
  imports: [DasarButtonComponent, DasarIcon],
  template: `<dasar-button>
    <dasar-icon name="a-b" class="projected-icon"></dasar-icon>
    <span class="projected-label">Save</span>
  </dasar-button>`,
})
class ProjectedHost {}

@Component({
  selector: 'test-button-form-host',
  standalone: true,
  imports: [DasarButtonComponent],
  template: `<form>
    <dasar-button type="submit">Send</dasar-button>
  </form>`,
})
class FormHost {}

type Fixture = ComponentFixture<DasarButton>;

interface FoundRule {
  selector: string;
  style: CSSStyleDeclaration;
  index: number;
  media: string | null;
}

const collectRules = (): FoundRule[] => {
  const found: FoundRule[] = [];
  let index = 0;
  const visit = (rules: CSSRuleList, media: string | null): void => {
    for (const rule of Array.from(rules)) {
      index += 1;
      const mediaRule = rule as CSSMediaRule;
      if (mediaRule.media && mediaRule.cssRules) {
        visit(mediaRule.cssRules, mediaRule.media.mediaText);
        continue;
      }
      const styleRule = rule as CSSStyleRule;
      if (typeof styleRule.selectorText === 'string' && styleRule.style) {
        found.push({
          selector: styleRule.selectorText,
          style: styleRule.style,
          index,
          media,
        });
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
    visit(rules, null);
  }
  return found;
};

// `:where()` adds no specificity, so a selector that carries the design marker
// matches the same element as the same selector with the wrapper removed
const plainSelector = (selector: string): string => selector.replace(/:where\(([^()]*)\)/g, '$1');

const matchesAny = (selector: string, element: Element): boolean =>
  selector.split(',').some((part) => {
    try {
      return element.matches(plainSelector(part.trim()));
    } catch {
      return false;
    }
  });

const isDesignScoped = (selector: string): boolean =>
  /data-dasar-design\s*=\s*['"]?on/.test(selector);

const specificity = (selector: string): number => {
  const withoutWhere = selector.replace(/:where\([^)]*\)/g, '');
  return (withoutWhere.match(/\[[^\]]*\]|\.[\w-]+/g) ?? []).length;
};

/** Every declaration from every non media rule that matches the element now. */
const styleOf = (element: Element): Map<string, string> => {
  const merged = new Map<string, string>();
  for (const rule of collectRules()) {
    if (rule.media) continue;
    if (!matchesAny(rule.selector, element)) continue;
    for (let position = 0; position < rule.style.length; position += 1) {
      const name = rule.style.item(position);
      merged.set(name, rule.style.getPropertyValue(name));
    }
  }
  return merged;
};

const valueOf = (style: Map<string, string>, names: string[]): string => {
  for (const name of names) {
    const value = style.get(name);
    if (value) return value.replace(/\s+/g, ' ').trim();
  }
  return '';
};

const rulesFor = (element: Element): FoundRule[] =>
  collectRules().filter((rule) => rule.media === null && matchesAny(rule.selector, element));

const setButtonInput = (fixture: Fixture, name: string, value: unknown): void => {
  try {
    fixture.componentRef.setInput(name, value);
  } catch (error) {
    throw new Error(`DasarButton declares no "${name}" input: ${String(error)}`);
  }
};

const configure = async (imports: unknown[] = [DasarButton]): Promise<void> => {
  await TestBed.configureTestingModule({ imports: imports as never[] }).compileComponents();
};

const createButton = async (inputs: Record<string, unknown> = {}): Promise<Fixture> => {
  const fixture = TestBed.createComponent(DasarButton);
  for (const [name, value] of Object.entries(inputs)) {
    setButtonInput(fixture, name, value);
  }
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};

const hostOf = (fixture: ComponentFixture<unknown>): HTMLElement =>
  fixture.nativeElement as HTMLElement;

const nativeOf = (fixture: ComponentFixture<unknown>): HTMLButtonElement => {
  const button = hostOf(fixture).querySelector('button.dasar-button-native');
  expect(button, 'the button component must render one native button').not.toBeNull();
  return button as HTMLButtonElement;
};

const contentOf = (fixture: ComponentFixture<unknown>): HTMLElement => {
  const content = hostOf(fixture).querySelector('.dasar-button-content');
  expect(
    content,
    'contracts section 0a adds one inner element with the class dasar-button-content inside the native button, and it is always present',
  ).not.toBeNull();
  return content as HTMLElement;
};

const withDesign = async (on: boolean, body: () => Promise<void> | void): Promise<void> => {
  const service = TestBed.inject(DasarThemeService) as any;
  if (on) {
    if (typeof service?.setNewDesign !== 'function') {
      throw new Error(
        'DasarThemeService.setNewDesign is missing, so the design marker cannot be turned on',
      );
    }
    service.setNewDesign(true);
  }
  try {
    await body();
  } finally {
    if (typeof service?.setNewDesign === 'function') service.setNewDesign(false);
    document.documentElement.removeAttribute('data-dasar-design');
  }
};

describe('DasarButton inner content element', () => {
  beforeEach(async () => {
    await configure();
  });

  it('renders exactly one dasar-button-content element inside the native button', async () => {
    const fixture = await createButton();
    const native = nativeOf(fixture);
    const content = contentOf(fixture);
    expect(native.querySelectorAll('.dasar-button-content').length).toBe(1);
    expect(native.contains(content)).toBe(true);
  });

  it('keeps the inner content element present with the design on', async () => {
    await withDesign(true, async () => {
      const fixture = await createButton();
      expect(nativeOf(fixture).querySelectorAll('.dasar-button-content').length).toBe(1);
    });
  });

  for (const designOn of [false, true]) {
    it(`holds the projected content inside the inner element with the design ${designOn ? 'on' : 'off'}`, async () => {
      await configure([DasarButton, ProjectedHost]);
      await withDesign(designOn, async () => {
        const fixture = TestBed.createComponent(ProjectedHost);
        fixture.detectChanges();
        await fixture.whenStable();
        const native = nativeOf(fixture);
        const content = contentOf(fixture);
        const label = hostOf(fixture).querySelector('.projected-label');
        expect(label, 'the projected label must render').not.toBeNull();
        expect(
          content.contains(label as Node),
          'contracts section 0a places the projected content inside .dasar-button-content',
        ).toBe(true);
        expect(
          native.querySelector(':scope > .projected-label'),
          'an app selector aimed at direct children of .dasar-button-native no longer matches projected content in either mode',
        ).toBeNull();
      });
    });
  }
});

describe('DasarButton with the design off', () => {
  beforeEach(async () => {
    await configure();
  });

  it('makes the inner element display contents so it adds no box', async () => {
    const fixture = await createButton();
    const content = contentOf(fixture);
    const rules = rulesFor(content).filter(
      (rule) => (rule.style.getPropertyValue('display') ?? '') !== '',
    );
    const base = rules.find(
      (rule) =>
        !isDesignScoped(rule.selector) && rule.style.getPropertyValue('display') === 'contents',
    );
    expect(
      base,
      'contracts section 0a requires a base rule that makes .dasar-button-content display contents with the design off',
    ).toBeDefined();
    expect(styleOf(content).get('display')).toBe('contents');
    expect(window.getComputedStyle(content).display).toBe('contents');
  });

  it('keeps the clipping and the nowrap on the native button', async () => {
    const fixture = await createButton();
    const native = nativeOf(fixture);
    const style = styleOf(native);
    expect(
      style.get('overflow'),
      'contracts section 0a keeps the current clipping on the native button with the design off',
    ).toBe('hidden');
    expect(
      style.get('white-space'),
      'contracts section 0a keeps the current nowrap on the native button with the design off',
    ).toBe('nowrap');
  });

  it('keeps the flex layout, the centring and the gap on the native button', async () => {
    const fixture = await createButton();
    const style = styleOf(nativeOf(fixture));
    expect(style.get('display')).toBe('inline-flex');
    expect(style.get('align-items')).toBe('center');
    expect(style.get('justify-content')).toBe('center');
    expect(valueOf(style, ['gap', 'column-gap'])).toContain('var(--dasar-btn-gap');
  });

  it('keeps the drawn height fixed and adds no minimum height', async () => {
    const fixture = await createButton({ size: 'md' });
    const style = styleOf(nativeOf(fixture));
    expect(
      style.get('height'),
      'contracts section 9.1 changes only the design on rule, so the design off size rule keeps the fixed drawn height',
    ).toContain('--dasar-btn-height-md');
    expect(
      valueOf(style, ['min-height', 'min-block-size']),
      'contracts section 9.1 makes the height a minimum only with the design on',
    ).toBe('');
  });
});

describe('DasarButton with the design on', () => {
  beforeEach(async () => {
    await configure();
  });

  it('stops the native button clipping and gives it a positioning context', async () => {
    await withDesign(true, async () => {
      const fixture = await createButton();
      const native = nativeOf(fixture);
      const style = styleOf(native);
      expect(
        style.get('position'),
        'contracts section 0a makes .dasar-button-native position relative with the design on, so the target pseudo element can be placed',
      ).toBe('relative');
      expect(
        style.get('overflow'),
        'contracts section 0a makes .dasar-button-native overflow visible with the design on, so the target is not clipped',
      ).toBe('visible');
    });
  });

  it('moves the clipping, the centring and the gap to the inner element', async () => {
    await withDesign(true, async () => {
      const fixture = await createButton();
      const content = contentOf(fixture);
      const style = styleOf(content);
      expect(
        ['flex', 'inline-flex'].includes(style.get('display') ?? ''),
        `contracts section 0a makes .dasar-button-content an inline flex box with the design on, and it is ${JSON.stringify(style.get('display'))}`,
      ).toBe(true);
      expect(style.get('overflow')).toBe('hidden');
      expect(style.get('white-space')).toBe('normal');
      expect(style.get('align-items')).toBe('center');
      expect(style.get('justify-content')).toBe('center');
      expect(
        valueOf(style, ['gap', 'column-gap']),
        'contracts section 0a keeps the gap on the same --dasar-btn-gap chain on the inner element',
      ).toContain('var(--dasar-btn-gap');
    });
  });

  it('places the design rules after the base rules they replace', async () => {
    await withDesign(true, async () => {
      const fixture = await createButton();
      const native = nativeOf(fixture);
      const content = contentOf(fixture);
      const rules = collectRules();
      const baseNative = rules.find(
        (rule) =>
          !isDesignScoped(rule.selector) &&
          rule.style.getPropertyValue('overflow') === 'hidden' &&
          matchesAny(rule.selector, native),
      );
      const designNative = rules.find(
        (rule) =>
          isDesignScoped(rule.selector) &&
          rule.style.getPropertyValue('overflow') === 'visible' &&
          matchesAny(rule.selector, native),
      );
      expect(baseNative, 'the base native button rule must declare overflow hidden').toBeDefined();
      expect(
        designNative,
        'contracts section 0a requires a design scoped rule that sets overflow visible on .dasar-button-native',
      ).toBeDefined();
      if (!baseNative || !designNative) return;
      expect(
        designNative.index,
        'the design rule must come after the base rule it replaces',
      ).toBeGreaterThan(baseNative.index);
      expect(specificity(designNative.selector)).toBeGreaterThanOrEqual(
        specificity(baseNative.selector),
      );

      const baseContent = rules.find(
        (rule) =>
          !isDesignScoped(rule.selector) &&
          rule.style.getPropertyValue('display') === 'contents' &&
          matchesAny(rule.selector, content),
      );
      const designContent = rules.find(
        (rule) =>
          isDesignScoped(rule.selector) &&
          rule.style.getPropertyValue('overflow') === 'hidden' &&
          matchesAny(rule.selector, content),
      );
      expect(baseContent, 'the base content rule must declare display contents').toBeDefined();
      expect(
        designContent,
        'contracts section 0a requires a design scoped rule that moves hidden overflow to .dasar-button-content',
      ).toBeDefined();
      if (!baseContent || !designContent) return;
      expect(designContent.index).toBeGreaterThan(baseContent.index);
      expect(specificity(designContent.selector)).toBeGreaterThanOrEqual(
        specificity(baseContent.selector),
      );
    });
  });

  it('matches the design rules only while the design marker is on the document element', async () => {
    const fixture = await createButton();
    const native = nativeOf(fixture);
    const content = contentOf(fixture);
    const designSelectors = collectRules()
      .filter((rule) => isDesignScoped(rule.selector))
      .map((rule) => rule.selector);
    expect(
      designSelectors.length,
      'the button stylesheet declares no design scoped rule, which contracts section 0a requires',
    ).toBeGreaterThan(0);
    const targets = (): string[] =>
      designSelectors.filter(
        (selector) => matchesAny(selector, native) || matchesAny(selector, content),
      );
    expect(
      targets(),
      'a design scoped rule must not match the button while the design marker is off',
    ).toEqual([]);
    await withDesign(true, () => {
      expect(
        targets().length,
        'a design scoped rule must match the native button or the inner content element while the design marker is on',
      ).toBeGreaterThan(0);
    });
  });
});

describe('DasarButton behaviour the structure must keep', () => {
  beforeEach(async () => {
    await configure([DasarButton, ProjectedHost, FormHost]);
  });

  it('runs a click listener on the native button', async () => {
    const fixture = await createButton();
    const native = nativeOf(fixture);
    let clicks = 0;
    native.addEventListener('click', () => {
      clicks += 1;
    });
    native.click();
    expect(clicks).toBe(1);
  });

  it('renders the disabled attribute and fires no click while disabled', async () => {
    const fixture = await createButton({ disabled: true });
    const native = nativeOf(fixture);
    expect(native.disabled).toBe(true);
    let clicks = 0;
    native.addEventListener('click', () => {
      clicks += 1;
    });
    native.click();
    expect(clicks, 'a disabled native button must not run its click listeners').toBe(0);
  });

  it('keeps type button as the default native type', async () => {
    const fixture = await createButton();
    expect(nativeOf(fixture).getAttribute('type')).toBe('button');
  });

  it('submits a form from a type submit button', async () => {
    const fixture = TestBed.createComponent(FormHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const form = hostOf(fixture).querySelector('form') as HTMLFormElement;
    let submitted = 0;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      submitted += 1;
    });
    const native = nativeOf(fixture);
    expect(native.getAttribute('type')).toBe('submit');
    native.click();
    expect(submitted, 'a native submit button must still submit its form').toBe(1);
  });

  it('renders a projected icon inside the inner content element', async () => {
    const fixture = TestBed.createComponent(ProjectedHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const content = contentOf(fixture);
    const icon = hostOf(fixture).querySelector('dasar-icon.projected-icon');
    expect(icon, 'the projected icon must render').not.toBeNull();
    expect(content.contains(icon as Node)).toBe(true);
    expect((icon as HTMLElement).querySelector('svg')).not.toBeNull();
  });
});
