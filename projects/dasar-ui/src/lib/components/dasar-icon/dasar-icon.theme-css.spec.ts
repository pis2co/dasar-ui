import { TestBed } from '@angular/core/testing';
import { DasarIcon } from './dasar-icon';
import { DASAR_THEME_PROVIDER } from '../dasar-theme-provider/dasar-theme-provider';
import { DasarThemeService } from '../../services/theme.service';
import { ICON_REGISTRY } from './dasar-icon.registry';

describe('DasarIcon theme CSS cascade', () => {
  async function render(
    inputs: Record<string, unknown> = {},
    componentConfig = {},
  ): Promise<SVGElement> {
    await TestBed.configureTestingModule({
      imports: [DasarIcon],
      providers: [
        { provide: DASAR_THEME_PROVIDER, useValue: { componentConfig } },
        { provide: DasarThemeService, useValue: null },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(DasarIcon);
    fixture.componentRef.setInput('name', 'a-b');
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('svg') as SVGElement;
  }

  it('keeps presentation defaults and adds no inline SVG style', async () => {
    const svg = await render();
    expect(svg.hasAttribute('style')).toBe(false);
    expect(svg.getAttribute('color')).toBe('currentColor');
    expect(svg.getAttribute('stroke')).toBe('currentColor');
    expect(svg.getAttribute('stroke-width')).toBe('2');
  });

  it('marks both properties when inputs and component config are unset', async () => {
    const svg = await render();
    expect(svg.hasAttribute('data-dasar-icon-theme-color')).toBe(true);
    expect(svg.hasAttribute('data-dasar-icon-theme-stroke')).toBe(true);
    expect(svg.querySelector('[data-dasar-icon-theme-color]')).toBeNull();
    expect(svg.querySelector('[data-dasar-icon-theme-stroke]')).toBeNull();
  });

  it('preserves registry stroke none and currentColor fill attributes below the marked SVG', async () => {
    await render();
    let unpaintedStrokes = 0;
    let currentColorFills = 0;
    for (const [name, nodes] of Object.entries(ICON_REGISTRY)) {
      if (
        !nodes.some(([, attrs]) => attrs['stroke'] === 'none' || attrs['fill'] === 'currentColor')
      ) {
        continue;
      }
      const fixture = TestBed.createComponent(DasarIcon);
      fixture.componentRef.setInput('name', name);
      fixture.detectChanges();
      const svg = fixture.nativeElement.querySelector('svg') as SVGElement;
      const children = Array.from(svg.children);
      nodes.forEach(([, attrs], index) => {
        if (attrs['stroke'] === 'none') {
          expect(children[index].getAttribute('stroke')).toBe('none');
          unpaintedStrokes += 1;
        }
        if (attrs['fill'] === 'currentColor') {
          expect(children[index].getAttribute('fill')).toBe('currentColor');
          currentColorFills += 1;
        }
        expect(children[index].hasAttribute('data-dasar-icon-theme-color')).toBe(false);
      });
      fixture.destroy();
    }
    expect(unpaintedStrokes).toBe(13);
    expect(currentColorFills).toBeGreaterThan(0);
  });

  for (const [source, inputs, config] of [
    ['input', { color: 'currentColor' }, {}],
    ['config', {}, { icon: { color: 'currentColor' } }],
  ] as const) {
    it(`does not mark color supplied by ${source}, even at the default value`, async () => {
      const svg = await render(inputs, config);
      expect(svg.hasAttribute('data-dasar-icon-theme-color')).toBe(false);
      expect(svg.hasAttribute('data-dasar-icon-theme-stroke')).toBe(true);
    });
  }

  for (const [source, inputs, config] of [
    ['input', { stroke: 2 }, {}],
    ['config', {}, { icon: { stroke: 2 } }],
  ] as const) {
    it(`does not mark stroke width supplied by ${source}, even at the default value`, async () => {
      const svg = await render(inputs, config);
      expect(svg.hasAttribute('data-dasar-icon-theme-color')).toBe(true);
      expect(svg.hasAttribute('data-dasar-icon-theme-stroke')).toBe(false);
    });
  }

  it('adds theme declarations only inside zero specificity selectors', async () => {
    await render();
    const rules = Array.from(document.querySelectorAll('style'))
      .flatMap((style) => Array.from((style.textContent ?? '').matchAll(/([^{}]+)\{([^{}]*)\}/g)))
      .filter((match) => /var\(--dasar-icon-(?:color|stroke-width)/.test(match[2]));
    expect(rules.length).toBeGreaterThanOrEqual(2);
    for (const [, selector, declarations] of rules) {
      expect(selector.trim()).toMatch(/^:where\([^()]+\)$/);
      expect(selector).toContain('svg[data-dasar-icon-theme-');
      expect(declarations).not.toContain('!important');
    }
    const declarations = rules.map((rule) => rule[2]).join('\n');
    expect(declarations).toMatch(/color:\s*var\(--dasar-icon-color,\s*currentColor\)/);
    expect(declarations).toMatch(/stroke:\s*var\(--dasar-icon-color,\s*currentColor\)/);
    expect(declarations).toMatch(/stroke-width:\s*var\(--dasar-icon-stroke-width,\s*2\)/);
  });
});
