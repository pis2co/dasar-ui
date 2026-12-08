import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DasarCardComponent } from './dasar-card';
import { DasarThemeService } from '../../services/theme.service';

@Component({
  imports: [DasarCardComponent],
  template: `
    <dasar-card
      label="Card"
      [size]="size"
      [spacing]="spacing"
      [fluid]="input === 'fluid'"
      [header-fluid]="input === 'headerFluid'"
      [body-fluid]="input === 'bodyFluid'"
      [caption-fluid]="input === 'captionFluid'"
      [action-fluid]="input === 'actionFluid'"
    >
      <span caption-slot>Caption</span>
      Body
      <span action-slot>Action</span>
    </dasar-card>
  `,
})
class FluidCardHost {
  input = '';
  size: 'sm' | 'md' | 'lg' = 'md';
  spacing: 'normal' | 'compact' = 'normal';
}

interface FoundRule {
  selector: string;
  style: CSSStyleDeclaration;
  index: number;
}

const collectRules = (): FoundRule[] => {
  const found: FoundRule[] = [];
  let index = 0;
  const visit = (rules: CSSRuleList): void => {
    for (const rule of Array.from(rules)) {
      index += 1;
      const mediaRule = rule as CSSMediaRule;
      if (mediaRule.media && mediaRule.cssRules) continue;
      const styleRule = rule as CSSStyleRule;
      if (typeof styleRule.selectorText === 'string' && styleRule.style) {
        found.push({ selector: styleRule.selectorText, style: styleRule.style, index });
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
  return found;
};

const winnerOf = (element: Element, property: string): FoundRule | undefined =>
  collectRules()
    .filter((rule) => {
      if (!rule.style.getPropertyValue(property)) return false;
      return rule.selector.split(',').some((selector) => {
        try {
          return element.matches(selector.replace(/:where\(([^()]*)\)/g, '$1'));
        } catch {
          return false;
        }
      });
    })
    .sort((left, right) => {
      const important = (rule: FoundRule): number =>
        Number(rule.style.getPropertyPriority(property) === 'important');
      const specificity = (rule: FoundRule): number =>
        (rule.selector.replace(/:where\([^)]*\)/g, '').match(/\[[^\]]*\]|\.[\w-]+/g) ?? []).length;
      return (
        important(right) - important(left) ||
        specificity(right) - specificity(left) ||
        right.index - left.index
      );
    })[0];

const sections = {
  headerFluid: '.dasar-card-header',
  bodyFluid: '.dasar-card-body',
  captionFluid: '.dasar-card-caption',
  actionFluid: '.dasar-card-actions',
};

describe('DasarCard fluid height guards', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FluidCardHost] }).compileComponents();
  });

  afterEach(() => {
    TestBed.inject(DasarThemeService).setNewDesign(false);
    document.documentElement.removeAttribute('data-dasar-design');
  });

  for (const [input, selector] of Object.entries(sections)) {
    it(`keeps ${input} padding and margin flush with the new design`, async () => {
      TestBed.inject(DasarThemeService).setNewDesign(true);
      document.documentElement.setAttribute('data-dasar-design', 'on');
      for (const spacing of ['normal', 'compact'] as const) {
        for (const size of ['sm', 'md', 'lg'] as const) {
          const fixture = TestBed.createComponent(FluidCardHost);
          fixture.componentInstance.input = input;
          fixture.componentInstance.spacing = spacing;
          fixture.componentInstance.size = size;
          fixture.changeDetectorRef.markForCheck();
          fixture.detectChanges();
          await fixture.whenStable();
          const section = (fixture.nativeElement as HTMLElement).querySelector(selector);
          expect(section).not.toBeNull();
          for (const property of ['padding', 'margin']) {
            const winner = winnerOf(section!, property);
            expect(winner?.style.getPropertyValue(property)).toMatch(/^0(px)?$/);
            expect(winner?.style.getPropertyPriority(property)).toBe('important');
          }
          fixture.destroy();
        }
      }
    });
  }

  it('keeps every section flush when the whole card is fluid', async () => {
    TestBed.inject(DasarThemeService).setNewDesign(true);
    document.documentElement.setAttribute('data-dasar-design', 'on');
    const fixture = TestBed.createComponent(FluidCardHost);
    fixture.componentInstance.input = 'fluid';
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    await fixture.whenStable();
    for (const selector of Object.values(sections)) {
      const section = (fixture.nativeElement as HTMLElement).querySelector(selector);
      expect(section).not.toBeNull();
      expect(winnerOf(section!, 'padding')?.style.getPropertyValue('padding')).toMatch(/^0(px)?$/);
    }
  });

  it('preserves the old design spacing and fluid rules', async () => {
    TestBed.inject(DasarThemeService).setNewDesign(false);
    document.documentElement.setAttribute('data-dasar-design', 'off');
    const fixture = TestBed.createComponent(FluidCardHost);
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    await fixture.whenStable();
    const body = (fixture.nativeElement as HTMLElement).querySelector('.dasar-card-body')!;
    expect(winnerOf(body, 'padding')?.style.getPropertyValue('padding').replace(/\s+/g, '')).toBe(
      'var(--dasar-card-normal-body-padding-vertical,var(--dasar-space-4))' +
        'var(--dasar-card-normal-body-padding-horizontal,var(--dasar-space-4))',
    );
    fixture.destroy();
    for (const [input, selector] of Object.entries(sections)) {
      const fixture = TestBed.createComponent(FluidCardHost);
      fixture.componentInstance.input = input;
      fixture.changeDetectorRef.markForCheck();
      fixture.detectChanges();
      await fixture.whenStable();
      const section = (fixture.nativeElement as HTMLElement).querySelector(selector)!;
      const winner = winnerOf(section, 'padding');
      expect(winner?.style.getPropertyValue('padding')).toMatch(/^0(px)?$/);
      expect(winner?.selector).not.toContain('data-dasar-design');
      fixture.destroy();
    }
  });
});
