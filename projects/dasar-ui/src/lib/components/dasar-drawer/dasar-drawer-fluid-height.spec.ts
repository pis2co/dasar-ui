import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DasarDrawerComponent } from './dasar-drawer';

@Component({
  standalone: true,
  imports: [DasarDrawerComponent],
  template: `<dasar-drawer [show]="true" label="Title">Body</dasar-drawer>`,
})
class FluidHost {}

interface Declaration {
  value: string;
  weight: number;
  order: number;
}

// CSSOM preserves variables, so compare declarations instead of jsdom geometry
const winnerOf = (element: Element, property: string): string => {
  const found: Declaration[] = [];
  let order = 0;
  const visit = (rules: CSSRuleList): void => {
    for (const rule of Array.from(rules)) {
      const styleRule = rule as CSSStyleRule;
      if (!styleRule.selectorText || !styleRule.style) continue;
      order += 1;
      const value = styleRule.style.getPropertyValue(property);
      if (!value) continue;
      for (const selector of styleRule.selectorText.split(',')) {
        if (selector.includes('::')) continue;
        try {
          if (!element.matches(selector.replace(/:where\(([^()]*)\)/g, '$1'))) continue;
        } catch {
          continue;
        }
        const plain = selector.replace(/:where\([^)]*\)/g, '');
        const weight = (plain.match(/\[[^\]]*\]|\.[\w-]+/g) ?? []).length;
        found.push({
          value,
          weight: weight + (styleRule.style.getPropertyPriority(property) ? 1000 : 0),
          order,
        });
      }
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      visit(sheet.cssRules);
    } catch {
      continue;
    }
  }
  return (found.sort((a, b) => b.weight - a.weight || b.order - a.order)[0]?.value ?? '')
    .replace(/\s+/g, '')
    .replace(/^0px$/, '0');
};

describe('drawer fluid height parity', () => {
  let panel: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FluidHost] }).compileComponents();
    const fixture = TestBed.createComponent(FluidHost);
    fixture.detectChanges();

    document.documentElement.setAttribute('data-dasar-design', 'on');
    panel = document.createElement('div');
    panel.className = 'dasar-drawer-container spacing-normal size-sm';
    document.body.append(panel);
  });

  afterEach(() => {
    panel.remove();
    document.documentElement.removeAttribute('data-dasar-design');
  });

  const sectionOf = (section: string): HTMLElement => {
    const sectionElement = document.createElement('div');
    sectionElement.className = 'dasar-drawer-' + section + ' fluid';
    panel.append(sectionElement);
    return sectionElement;
  };

  const buttonOf = (section: Element, close = ''): HTMLElement => {
    const wrapper = document.createElement('div');
    wrapper.className = close;
    section.append(wrapper);
    const host = document.createElement('dasar-button');
    wrapper.append(host);
    const button = document.createElement('button');
    button.className = 'dasar-button-native size-sm';
    host.append(button);
    return button;
  };

  it('headerFluid preserves the old close control geometry', () => {
    const header = sectionOf('header');
    const button = buttonOf(header, 'dasar-drawer-close');
    expect(winnerOf(header, 'padding')).toBe('0');
    expect(winnerOf(button, 'font-size')).toBe('var(--dasar-font-size-sm)');
    expect(winnerOf(button, 'height')).toBe('var(--dasar-btn-height-sm,var(--dasar-space-8))');
  });

  it('bodyFluid keeps flush padding and the old available body height', () => {
    const body = sectionOf('body');
    expect(winnerOf(body, 'padding')).toBe('0');
    const header = sectionOf('header');
    header.classList.remove('fluid');
    const actions = sectionOf('actions');
    actions.classList.remove('fluid');
    expect(winnerOf(header, 'padding')).toBe(
      'var(--dasar-drawer-header-padding,var(--dasar-space-base)var(--dasar-space-4))',
    );
    expect(winnerOf(actions, 'padding')).toBe(
      'var(--dasar-drawer-actions-padding,var(--dasar-space-base)var(--dasar-space-4))',
    );
    const button = buttonOf(actions);
    expect(winnerOf(button, 'height')).toBe('var(--dasar-btn-height-md,var(--dasar-space-10))');
  });

  it('actionFluid keeps the old default action height across parent sizes', () => {
    for (const size of ['sm', 'md', 'lg']) {
      panel.className = 'dasar-drawer-container spacing-normal size-' + size;
      const actions = sectionOf('actions');
      const button = buttonOf(actions);
      expect(winnerOf(actions, 'padding')).toBe('0');
      expect(winnerOf(button, 'font-size')).toBe('var(--dasar-font-size-base)');
      expect(winnerOf(button, 'height')).toBe('var(--dasar-btn-height-md,var(--dasar-space-10))');
    }
  });

  it('leaves the old design fluid padding and close rules unchanged', () => {
    document.documentElement.setAttribute('data-dasar-design', 'off');
    for (const section of ['header', 'body', 'actions']) {
      expect(winnerOf(sectionOf(section), 'padding')).toBe('0');
    }
    const button = buttonOf(sectionOf('header'), 'dasar-drawer-close built-in');
    button.classList.add('icon-only');
    expect(winnerOf(button, 'height')).toBe('var(--dasar-space-8)');
  });
});
