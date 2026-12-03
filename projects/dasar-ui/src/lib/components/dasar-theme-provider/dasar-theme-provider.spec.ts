/// <reference types="node" />
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarThemeProviderComponent } from './dasar-theme-provider';
import { DasarThemeConfig, DasarThemeMode } from '@models/theme.model';
import { readFileSync } from 'node:fs';
import { compileString } from 'sass';

@Component({
  selector: 'app-theme-provider-host',
  standalone: true,
  imports: [DasarThemeProviderComponent],
  template: `<dasar-theme-provider
    [mode]="mode()"
    [tokenConfig]="tokens()"
  ></dasar-theme-provider>`,
})
class ThemeProviderHost {
  mode = signal<DasarThemeMode>('light');
  tokens = signal<DasarThemeConfig['tokens']>({});
}

describe('DasarThemeProviderComponent component tokens', () => {
  let fixture: ComponentFixture<ThemeProviderHost>;
  const host = () => fixture.nativeElement.querySelector('dasar-theme-provider') as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ThemeProviderHost],
    }).compileComponents();

    fixture = TestBed.createComponent(ThemeProviderHost);
    await fixture.whenStable();
  });

  it('injects tabs, overlay and modal tokens on its host element', async () => {
    fixture.componentInstance.tokens.set({
      light: {
        ripple: { color: 'rebeccapurple' },
        tabs: { listPaddingNormal: '11px', scrollFade: '20px' },
        overlay: { background: 'rgba(9, 9, 9, 0.2)' },
        modal: { titleColor: '#123456', elevatedShadow: 'none' },
      },
    });
    await fixture.whenStable();

    expect(host().style.getPropertyValue('--dasar-tabs-list-padding-normal')).toBe('11px');
    expect(host().style.getPropertyValue('--dasar-ripple-color')).toBe('rebeccapurple');
    expect(host().style.getPropertyValue('--dasar-tabs-scroll-fade')).toBe('20px');
    expect(host().style.getPropertyValue('--dasar-overlay-background')).toBe('rgba(9, 9, 9, 0.2)');
    expect(host().style.getPropertyValue('--dasar-modal-title-color')).toBe('#123456');
    expect(host().style.getPropertyValue('--dasar-modal-elevated-shadow')).toBe('none');
  });

  it('falls back to the light tokens when the mode has none', async () => {
    fixture.componentInstance.tokens.set({
      light: { overlay: { blur: '3px' }, modal: { widthSm: '240px' } },
    });
    await fixture.whenStable();

    fixture.componentInstance.mode.set('dark');
    await fixture.whenStable();

    expect(host().style.getPropertyValue('--dasar-overlay-blur')).toBe('3px');
    expect(host().style.getPropertyValue('--dasar-modal-width-sm')).toBe('240px');
  });

  it('prefers the dark tokens for the dark mode', async () => {
    fixture.componentInstance.tokens.set({
      light: { modal: { widthSm: '240px' } },
      dark: { modal: { widthSm: '320px' } },
    });
    await fixture.whenStable();

    fixture.componentInstance.mode.set('dark');
    await fixture.whenStable();

    expect(host().style.getPropertyValue('--dasar-modal-width-sm')).toBe('320px');
  });

  it('removes tokens that are no longer part of the config', async () => {
    fixture.componentInstance.tokens.set({ light: { overlay: { blur: '3px' } } });
    await fixture.whenStable();
    expect(host().style.getPropertyValue('--dasar-overlay-blur')).toBe('3px');

    fixture.componentInstance.tokens.set({ light: { overlay: { blur: '9px' } } });
    await fixture.whenStable();
    expect(host().style.getPropertyValue('--dasar-overlay-blur')).toBe('9px');

    fixture.componentInstance.tokens.set({});
    await fixture.whenStable();
    expect(host().style.getPropertyValue('--dasar-overlay-blur')).toBe('');
  });
});

@Component({
  selector: 'app-nested-theme-provider-host',
  standalone: true,
  imports: [DasarThemeProviderComponent],
  template: `
    <dasar-theme-provider id="outer" [mode]="outer()" [tokenConfig]="tokens">
      <dasar-theme-provider id="own" [mode]="inner()"></dasar-theme-provider>
      <dasar-theme-provider id="inherit"></dasar-theme-provider>
    </dasar-theme-provider>
  `,
})
class NestedProviderHost {
  outer = signal<DasarThemeMode | undefined>('light');
  inner = signal<DasarThemeMode | undefined>(undefined);
  tokens: DasarThemeConfig['tokens'] = {
    light: { common: { primaryColor: '#111111' } },
    dark: { common: { primaryColor: '#eeeeee' } },
  };
}

describe('DasarThemeProviderComponent nested modes', () => {
  let fixture: ComponentFixture<NestedProviderHost>;
  const provider = (id: string) => fixture.nativeElement.querySelector(`#${id}`) as HTMLElement;
  const theme = (id: string) => provider(id).getAttribute('data-theme');
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [NestedProviderHost] }).compileComponents();
    fixture = TestBed.createComponent(NestedProviderHost);
    await settle();
  });

  it('defaults a top-level provider to light', async () => {
    fixture.componentInstance.outer.set(undefined);
    await settle();

    expect(theme('outer')).toBe('light');
  });

  it('follows the parent when it has no mode of its own', async () => {
    expect(theme('inherit')).toBe('light');

    fixture.componentInstance.outer.set('dark');
    await settle();

    expect(theme('outer')).toBe('dark');
    expect(theme('inherit')).toBe('dark');
    expect(theme('own')).toBe('dark');
  });

  it('uses its own mode inside a parent with another mode', async () => {
    fixture.componentInstance.inner.set('dark');
    await settle();

    expect(theme('outer')).toBe('light');
    expect(theme('own')).toBe('dark');
    expect(theme('inherit')).toBe('light');
  });

  it('keeps its own mode when the parent changes', async () => {
    fixture.componentInstance.inner.set('light');
    fixture.componentInstance.outer.set('dark');
    await settle();

    expect(theme('own')).toBe('light');
    expect(theme('inherit')).toBe('dark');
  });

  it('switches back to the parent mode when its own mode is removed', async () => {
    fixture.componentInstance.inner.set('dark');
    await settle();
    expect(theme('own')).toBe('dark');

    fixture.componentInstance.inner.set(undefined);
    await settle();

    expect(theme('own')).toBe('light');
  });

  it('uses the parent tokens of its own mode', async () => {
    expect(provider('own').style.getPropertyValue('--dasar-theme-primary-color')).toBe('#111111');

    fixture.componentInstance.inner.set('dark');
    await settle();

    expect(provider('own').style.getPropertyValue('--dasar-theme-primary-color')).toBe('#eeeeee');
    expect(provider('outer').style.getPropertyValue('--dasar-theme-primary-color')).toBe('#111111');
  });
});
@Component({
  selector: 'app-color-provider-host',
  standalone: true,
  imports: [DasarThemeProviderComponent],
  template: `<dasar-theme-provider
    [mode]="mode()"
    [tokenConfig]="tokens()"
    [colorConfig]="colors()"
  ></dasar-theme-provider>`,
})
class ColorProviderHost {
  mode = signal<DasarThemeMode>('light');
  tokens = signal<DasarThemeConfig['tokens']>({});
  colors = signal<DasarThemeConfig['colors'] | undefined>(undefined);
}

function customColors(shades: { [shade: string]: string } = { 500: '#123456', 700: '#123457' }) {
  return {
    primary: { base: '#1b4d8e', ...shades },
    neutral: { base: '#111827' },
    success: { base: '#059669' },
    danger: { base: '#dc2626' },
    warning: { base: '#d97706' },
  } as DasarThemeConfig['colors'];
}

describe('DasarThemeProviderComponent custom colors', () => {
  let fixture: ComponentFixture<ColorProviderHost>;
  const host = () => fixture.nativeElement.querySelector('dasar-theme-provider') as HTMLElement;
  const color = (name: string) => host().style.getPropertyValue(name);
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ColorProviderHost] }).compileComponents();
    fixture = TestBed.createComponent(ColorProviderHost);
    await settle();
  });

  it('adds the custom color variables to the host element', async () => {
    fixture.componentInstance.colors.set(customColors());
    await settle();

    expect(color('--dasar-primary-500')).toBe('#123456');
    expect(color('--dasar-primary-700')).toBe('#123457');
  });

  it('keeps the custom color variables after a mode change', async () => {
    fixture.componentInstance.colors.set(customColors());
    await settle();

    fixture.componentInstance.mode.set('dark');
    await settle();

    expect(host().getAttribute('data-theme')).toBe('dark');
    expect(color('--dasar-primary-500'), 'the mode change removed the custom color').toBe(
      '#123456',
    );
    expect(color('--dasar-primary-700')).toBe('#123457');
  });

  it('keeps the custom color variables after a tokenConfig change', async () => {
    fixture.componentInstance.colors.set(customColors());
    await settle();

    fixture.componentInstance.tokens.set({ light: { overlay: { blur: '3px' } } });
    await settle();

    expect(color('--dasar-overlay-blur')).toBe('3px');
    expect(color('--dasar-primary-500'), 'the token change removed the custom color').toBe(
      '#123456',
    );
  });

  it('removes the custom color variables when colorConfig is cleared', async () => {
    fixture.componentInstance.colors.set(customColors());
    await settle();
    expect(color('--dasar-primary-500')).toBe('#123456');

    fixture.componentInstance.colors.set(undefined);
    await settle();

    expect(color('--dasar-primary-500'), 'the cleared colorConfig kept its custom color').toBe('');
    expect(color('--dasar-primary-700')).toBe('');
  });

  it('removes a shade that a new colorConfig leaves out', async () => {
    fixture.componentInstance.colors.set(customColors({ 500: '#123456', 700: '#123457' }));
    await settle();

    fixture.componentInstance.colors.set(customColors({ 700: '#123457' }));
    await settle();

    expect(color('--dasar-primary-700')).toBe('#123457');
    expect(color('--dasar-primary-500'), 'the dropped shade stayed on the host').toBe('');
  });
});

@Component({
  selector: 'app-nested-color-provider-host',
  standalone: true,
  imports: [DasarThemeProviderComponent],
  template: `
    <dasar-theme-provider id="outer" [mode]="outer()">
      <dasar-theme-provider id="inner" [colorConfig]="colors()"></dasar-theme-provider>
    </dasar-theme-provider>
  `,
})
class NestedColorProviderHost {
  outer = signal<DasarThemeMode>('light');
  colors = signal<DasarThemeConfig['colors'] | undefined>(undefined);
}

describe('DasarThemeProviderComponent nested custom colors', () => {
  let fixture: ComponentFixture<NestedColorProviderHost>;
  const provider = (id: string) => fixture.nativeElement.querySelector('#' + id) as HTMLElement;
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NestedColorProviderHost],
    }).compileComponents();
    fixture = TestBed.createComponent(NestedColorProviderHost);
    await settle();
  });

  it('keeps the custom color variables when a parent mode change moves it', async () => {
    fixture.componentInstance.colors.set(customColors());
    await settle();
    expect(provider('inner').style.getPropertyValue('--dasar-primary-500')).toBe('#123456');

    fixture.componentInstance.outer.set('dark');
    await settle();

    expect(provider('inner').getAttribute('data-theme')).toBe('dark');
    expect(
      provider('inner').style.getPropertyValue('--dasar-primary-500'),
      'the parent mode change removed the custom color of the nested provider',
    ).toBe('#123456');
  });
});

@Component({
  selector: 'app-light-inside-dark-host',
  standalone: true,
  imports: [DasarThemeProviderComponent],
  template: `
    <dasar-theme-provider id="outer" mode="dark">
      <dasar-theme-provider id="inner" mode="light"></dasar-theme-provider>
    </dasar-theme-provider>
  `,
})
class LightInsideDarkHost {}

describe('DasarThemeProviderComponent plain text color', () => {
  let fixture: ComponentFixture<LightInsideDarkHost>;
  const provider = (id: string) => fixture.nativeElement.querySelector('#' + id) as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [LightInsideDarkHost] }).compileComponents();
    fixture = TestBed.createComponent(LightInsideDarkHost);
    await fixture.whenStable();
  });

  it('sets the light text color on a light provider inside a dark one', () => {
    expect(provider('inner').getAttribute('data-theme')).toBe('light');
    expect(
      provider('inner').style.getPropertyValue('--dasar-theme-text-color'),
      'the light provider inside a dark one did not set the light text color',
    ).toBe('#111827');
  });

  it('paints the wrapper with the provider text color variable', () => {
    const rule = wrapperRules().find((entry) =>
      (entry.declarations['color'] ?? '').includes('var(--dasar-theme-text-color)'),
    );

    expect(
      rule,
      'no .dasar-theme-wrapper rule paints its text with var(--dasar-theme-text-color)',
    ).toBeTruthy();
  });

  it('resets the text color for a light selector in the library stylesheet', () => {
    const lightRule = themeProviderRules().find(
      (entry) =>
        /\[data-theme=['"]?light['"]?\]/.test(entry.selector) &&
        entry.declarations['--dasar-theme-text-color'] !== undefined,
    );

    expect(
      lightRule?.declarations['--dasar-theme-text-color'],
      'no light selector rule in the library stylesheet sets the light text color',
    ).toBe('#111827');
  });

  it('keeps the root text color of the library stylesheet', () => {
    const rootRule = themeProviderRules().find(
      (entry) =>
        entry.selector.split(',').some((part) => part.trim() === ':root') &&
        entry.declarations['--dasar-theme-text-color'] !== undefined,
    );

    expect(rootRule?.declarations['--dasar-theme-text-color']).toBe('#111827');
  });
});

describe('DasarThemeProviderComponent textPrimaryColor', () => {
  let fixture: ComponentFixture<ThemeProviderHost>;
  const host = () => fixture.nativeElement.querySelector('dasar-theme-provider') as HTMLElement;
  const textColor = () => host().style.getPropertyValue('--dasar-theme-text-color');
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ThemeProviderHost] }).compileComponents();
    fixture = TestBed.createComponent(ThemeProviderHost);
    await settle();
  });

  it('follows textPrimaryColor in the plain text color', async () => {
    fixture.componentInstance.tokens.set({ light: { common: { textPrimaryColor: '#0a0b0c' } } });
    await settle();

    expect(textColor(), 'textPrimaryColor did not reach --dasar-theme-text-color').toBe('#0a0b0c');
  });

  it('restores the mode default when the textPrimaryColor override is removed', async () => {
    fixture.componentInstance.tokens.set({ light: { common: { textPrimaryColor: '#0a0b0c' } } });
    await settle();
    expect(textColor()).toBe('#0a0b0c');

    fixture.componentInstance.tokens.set({});
    await settle();

    expect(textColor()).toBe('#111827');
  });

  it('keeps the default text primary color when the app sets no textPrimaryColor', async () => {
    expect(host().style.getPropertyValue('--dasar-theme-text-primary-color')).toBe('#111827');

    fixture.componentInstance.mode.set('dark');
    await settle();

    expect(host().style.getPropertyValue('--dasar-theme-text-primary-color')).toBe('#ffffff');
  });
});

describe('DasarThemeProviderComponent wrapper inputs', () => {
  let fixture: ComponentFixture<DasarThemeProviderComponent>;
  const wrapper = () => fixture.nativeElement.querySelector('.dasar-theme-wrapper') as HTMLElement;
  const setInput = (name: string, value: unknown) =>
    (fixture.componentRef as any).setInput(name, value);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DasarThemeProviderComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(DasarThemeProviderComponent);
    await fixture.whenStable();
  });

  it('renders one wrapper element with the dasar-theme-wrapper class', () => {
    expect(wrapper()).toBeTruthy();
    expect(wrapper().classList).toContain('dasar-theme-wrapper');
  });

  it('adds the wrapper-class names to the wrapper element', () => {
    setInput('wrapper-class', 'app-one app-two');
    fixture.detectChanges();

    expect(wrapper().classList, 'wrapper-class did not reach the wrapper element').toContain(
      'app-one',
    );
    expect(wrapper().classList).toContain('app-two');
  });

  it('updates the wrapper classes when wrapper-class changes', () => {
    setInput('wrapper-class', 'app-one');
    fixture.detectChanges();
    expect(wrapper().classList).toContain('app-one');

    setInput('wrapper-class', 'app-two');
    fixture.detectChanges();

    expect(wrapper().classList).toContain('app-two');
    expect(wrapper().classList).not.toContain('app-one');
    expect(wrapper().classList).toContain('dasar-theme-wrapper');
  });

  it('adds the wrapper-style declarations to the wrapper element', () => {
    setInput('wrapper-style', { paddingTop: '4px' });
    fixture.detectChanges();

    expect(wrapper().style.paddingTop, 'wrapper-style did not reach the wrapper element').toBe(
      '4px',
    );
  });

  it('updates the wrapper style when wrapper-style changes', () => {
    setInput('wrapper-style', { paddingTop: '4px' });
    fixture.detectChanges();

    setInput('wrapper-style', { paddingTop: '9px' });
    fixture.detectChanges();

    expect(wrapper().style.paddingTop).toBe('9px');
  });

  it('takes no wrapper class from the component config', () => {
    setInput('componentConfig', { themeProvider: { wrapperClass: 'from-config' } });
    fixture.detectChanges();

    expect(wrapper().classList, 'a config key reached the wrapper element').not.toContain(
      'from-config',
    );
  });
});

interface StyleRule {
  selector: string;
  media: string;
  declarations: Record<string, string>;
}

let cachedLibraryCss: string | undefined;

function libraryCss(): string {
  if (cachedLibraryCss === undefined) {
    cachedLibraryCss = compileString(
      readFileSync('projects/dasar-ui/src/lib/styles/theme.scss', 'utf8'),
    ).css;
  }
  return cachedLibraryCss;
}

function declarationsOf(body: string): Record<string, string> {
  const declarations: Record<string, string> = {};
  for (const part of body.split(';')) {
    const separator = part.indexOf(':');
    if (separator === -1) continue;
    const name = part.slice(0, separator).trim();
    if (name) declarations[name] = part.slice(separator + 1).trim();
  }
  return declarations;
}

function parseRules(css: string, media = ''): StyleRule[] {
  const rules: StyleRule[] = [];
  let index = 0;
  while (index < css.length) {
    const open = css.indexOf('{', index);
    if (open === -1) break;
    const prelude = css
      .slice(index, open)
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .trim();
    let depth = 0;
    let close = open;
    for (; close < css.length; close++) {
      if (css[close] === '{') depth++;
      else if (css[close] === '}') {
        depth--;
        if (depth === 0) break;
      }
    }
    const body = css.slice(open + 1, close);
    if (prelude.startsWith('@media')) {
      rules.push(...parseRules(body, prelude.slice('@media'.length).trim()));
    } else if (!prelude.startsWith('@')) {
      rules.push({ selector: prelude, media, declarations: declarationsOf(body) });
    }
    index = close + 1;
  }
  return rules;
}

function themeProviderRules(): StyleRule[] {
  const documentCss = Array.from(document.querySelectorAll('style'))
    .map((element) => element.textContent ?? '')
    .join('\n');
  return [...parseRules(libraryCss()), ...parseRules(documentCss)];
}

function wrapperRules(): StyleRule[] {
  return themeProviderRules().filter((entry) => entry.selector.includes('.dasar-theme-wrapper'));
}

describe('DasarThemeProviderComponent wrapper motion and design colors', () => {
  // The provider ships these rules with its own styles, which exist only while one is rendered
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DasarThemeProviderComponent],
    }).compileComponents();
    await TestBed.createComponent(DasarThemeProviderComponent).whenStable();
  });

  it('turns the wrapper background transition off for reduced motion', () => {
    const reduced = wrapperRules().find((entry) =>
      /prefers-reduced-motion\s*:\s*reduce/.test(entry.media),
    );

    expect(
      reduced,
      'no prefers-reduced-motion reduce rule targets .dasar-theme-wrapper',
    ).toBeTruthy();
    const value =
      reduced?.declarations['transition'] ?? reduced?.declarations['transition-duration'];
    expect(
      value,
      'the reduced motion rule does not turn the wrapper background transition off',
    ).toMatch(/none|0ms|0s/);
  });

  it('uses the 250ms design duration for the wrapper transition with the design on', () => {
    const design = wrapperRules().find(
      (entry) =>
        /data-dasar-design/.test(entry.selector) &&
        (entry.declarations['transition'] ?? entry.declarations['transition-duration']) !==
          undefined,
    );

    expect(
      design,
      'no design on rule sets the .dasar-theme-wrapper transition, so it keeps the current 300ms',
    ).toBeTruthy();
    const value = design?.declarations['transition'] ?? design?.declarations['transition-duration'];
    expect(value, 'the design on wrapper transition is not the 250ms design duration').toMatch(
      /--dasar-ds-duration-250|250ms/,
    );
  });

  it('maps the wrapper secondary text color to the design color with the design on', () => {
    const design = themeProviderRules().find(
      (entry) =>
        /data-dasar-design/.test(entry.selector) &&
        (entry.declarations['--dasar-theme-text-secondary-color'] ?? '').includes(
          '--dasar-ds-text-secondary-color',
        ),
    );

    expect(
      design,
      'no design on rule maps --dasar-theme-text-secondary-color to --dasar-ds-text-secondary-color',
    ).toBeTruthy();
  });

  it('maps the accent text design color with the design on', () => {
    const design = themeProviderRules().find(
      (entry) =>
        /data-dasar-design/.test(entry.selector) &&
        (entry.declarations['--dasar-theme-text-primary-accent-color'] ?? '').includes(
          'var(--dasar-ds-text-primary-accent-color)',
        ),
    );
    expect(
      design,
      'no design on rule maps --dasar-theme-text-primary-accent-color to the design accent color',
    ).toBeTruthy();
  });
});
