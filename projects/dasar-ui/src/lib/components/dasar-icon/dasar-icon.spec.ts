import { Component, Provider } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarIcon } from './dasar-icon';
import {
  DASAR_THEME_PROVIDER,
  DasarThemeProviderComponent,
} from '../dasar-theme-provider/dasar-theme-provider';
import { DasarThemeService } from '../../services/theme.service';

@Component({
  selector: 'test-icon-host',
  standalone: true,
  imports: [DasarIcon],
  template: `<dasar-icon
    [name]="name"
    [color]="color"
    [stroke]="stroke"
    [size]="size"
  ></dasar-icon>`,
})
class IconHost {
  name: any = '';
  color: any = 'currentColor';
  stroke: any = 2;
  size: any = 'md';
}

@Component({
  selector: 'test-icon-app-class-host',
  standalone: true,
  imports: [DasarIcon],
  template: `<dasar-icon class="app-owned" name="a-b"></dasar-icon>`,
})
class IconAppClassHost {}

@Component({
  selector: 'test-icon-token-host',
  standalone: true,
  imports: [DasarThemeProviderComponent, DasarIcon],
  template: `<dasar-theme-provider [tokenConfig]="tokens"
    ><dasar-icon name="a-b"></dasar-icon
  ></dasar-theme-provider>`,
})
class IconTokenHost {
  tokens: any = undefined;
}

@Component({
  selector: 'test-icon-token-explicit-host',
  standalone: true,
  imports: [DasarThemeProviderComponent, DasarIcon],
  template: `<dasar-theme-provider [tokenConfig]="tokens"
    ><dasar-icon name="a-b" color="blue"></dasar-icon
  ></dasar-theme-provider>`,
})
class IconTokenExplicitHost {
  tokens: any = { light: { icon: { color: 'red', strokeWidth: 4 } } };
}

describe('DasarIcon', () => {
  let component: DasarIcon;
  let fixture: ComponentFixture<DasarIcon>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DasarIcon, IconHost],
    }).compileComponents();

    fixture = TestBed.createComponent(DasarIcon);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('svg content escaping', () => {
    const ATTRIBUTE_PAYLOAD = '" onload="injected';
    const ELEMENT_PAYLOAD = '"><marker id="injected"></marker>';

    let hostFixture: ComponentFixture<IconHost>;
    let host: IconHost;

    function assertSingleSafeSvg(): void {
      const root = hostFixture.nativeElement as HTMLElement;
      expect(root.querySelectorAll('svg').length).toBe(1);
      expect(root.querySelector('marker')).toBeNull();
      for (const el of Array.from(root.querySelectorAll('*'))) {
        for (const attr of Array.from(el.attributes)) {
          expect(attr.name.startsWith('on')).toBe(false);
        }
      }
    }

    beforeEach(() => {
      hostFixture = TestBed.createComponent(IconHost);
      host = hostFixture.componentInstance;
      host.name = 'a-b';
    });

    it('escapes a color that tries to add an event handler attribute', () => {
      host.color = `red${ATTRIBUTE_PAYLOAD}`;
      hostFixture.detectChanges();
      assertSingleSafeSvg();
    });

    it('escapes a color that tries to add a marker element', () => {
      host.color = `red${ELEMENT_PAYLOAD}`;
      hostFixture.detectChanges();
      assertSingleSafeSvg();
    });

    it('escapes a stroke that tries to add an event handler attribute', () => {
      host.stroke = `2${ATTRIBUTE_PAYLOAD}`;
      hostFixture.detectChanges();
      assertSingleSafeSvg();
    });

    it('escapes a stroke that tries to add a marker element', () => {
      host.stroke = `2${ELEMENT_PAYLOAD}`;
      hostFixture.detectChanges();
      assertSingleSafeSvg();
    });

    it('escapes a size that tries to add an event handler attribute', () => {
      host.size = `md${ATTRIBUTE_PAYLOAD}`;
      hostFixture.detectChanges();
      assertSingleSafeSvg();
    });

    it('escapes a size that tries to add a marker element', () => {
      host.size = `md${ELEMENT_PAYLOAD}`;
      hostFixture.detectChanges();
      assertSingleSafeSvg();
    });

    it('renders no icon and throws nothing for a name inherited from the prototype', () => {
      host.name = 'constructor';
      expect(() => hostFixture.detectChanges()).not.toThrow();
      expect(hostFixture.nativeElement.querySelector('svg')).toBeNull();
    });
  });

  describe('normal values', () => {
    function renderSvg(props: { color?: any; stroke?: any; size?: any }): SVGElement {
      const hostFixture = TestBed.createComponent(IconHost);
      const host = hostFixture.componentInstance;
      host.name = 'a-b';
      if (props.color !== undefined) host.color = props.color;
      if (props.stroke !== undefined) host.stroke = props.stroke;
      if (props.size !== undefined) host.size = props.size;
      hostFixture.detectChanges();
      return hostFixture.nativeElement.querySelector('svg');
    }

    it('keeps color values unchanged in the stroke attribute', () => {
      const colors = ['red', 'currentColor', 'rgb(10, 20, 30)', 'var(--dasar-theme-primary-color)'];
      for (const color of colors) {
        expect(renderSvg({ color }).getAttribute('stroke')).toBe(color);
      }
    });

    it('keeps a numeric stroke unchanged in the stroke-width attribute', () => {
      expect(renderSvg({ stroke: 3 }).getAttribute('stroke-width')).toBe('3');
    });

    it('keeps a numeric size unchanged in the width and height attributes', () => {
      const el = renderSvg({ size: 48 });
      expect(el.getAttribute('width')).toBe('48');
      expect(el.getAttribute('height')).toBe('44');
    });
  });
});
type IconFixture = ComponentFixture<DasarIcon>;

const configureIconTestBed = async (providers: Provider[] = []): Promise<void> => {
  await TestBed.configureTestingModule({ imports: [DasarIcon], providers }).compileComponents();
};

const setIconInput = (fixture: IconFixture, name: string, value: unknown): void => {
  try {
    fixture.componentRef.setInput(name, value);
  } catch (error) {
    throw new Error(
      `DasarIcon declares no "${name}" input, which the approved icon additions require: ${String(error)}`,
    );
  }
};

const createIcon = async (inputs: Record<string, unknown> = {}): Promise<IconFixture> => {
  const fixture = TestBed.createComponent(DasarIcon);
  for (const [name, value] of Object.entries({ name: 'a-b', ...inputs })) {
    setIconInput(fixture, name, value);
  }
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};

const iconRoot = (fixture: IconFixture): HTMLElement => fixture.nativeElement as HTMLElement;

const iconSvg = (fixture: IconFixture): SVGElement | null => iconRoot(fixture).querySelector('svg');

const iconWrapper = (fixture: IconFixture): HTMLElement | null =>
  iconRoot(fixture).querySelector('.dasar-icon');

const setNewDesign = (service: any, enabled: boolean): void => {
  if (typeof service?.setNewDesign !== 'function') {
    throw new Error(
      'DasarThemeService.setNewDesign(enabled) is missing, so the design cannot be turned on: the approved app-wide setting requires it',
    );
  }
  service.setNewDesign(enabled);
};

const clearNewDesign = (service: any): void => {
  if (typeof service?.setNewDesign === 'function') {
    service.setNewDesign(false);
  }
  document.documentElement.removeAttribute('data-dasar-design');
};

const customProperties = (element: HTMLElement): Record<string, string> => {
  const values: Record<string, string> = {};
  for (let index = 0; index < element.style.length; index += 1) {
    const name = element.style.item(index);
    if (name.startsWith('--')) {
      values[name] = element.style.getPropertyValue(name).trim();
    }
  }
  return values;
};

const accessibleName = (svg: SVGElement): string | null => {
  const ariaLabel = svg.getAttribute('aria-label');
  if (ariaLabel !== null) {
    return ariaLabel;
  }
  const title = svg.querySelector('title');
  return title ? title.textContent : null;
};

const colorPropertyReaches = (element: Element, color: string): boolean => {
  for (let node: Element | null = element; node; node = node.parentElement) {
    if ((node as SVGElement).style?.getPropertyValue('color') === color) {
      return true;
    }
    if (node.getAttribute('color') === color) {
      return true;
    }
  }
  return false;
};

const currentColorFillsWithoutTheInput = (svg: SVGElement, color: string): string[] => {
  const stuck: string[] = [];
  for (const element of Array.from(svg.querySelectorAll('[fill]'))) {
    if ((element.getAttribute('fill') ?? '').toLowerCase() !== 'currentcolor') {
      continue;
    }
    if (colorPropertyReaches(element, color)) {
      continue;
    }
    stuck.push(element.tagName);
  }
  return stuck;
};

const OFF_SIZES: { size: any; width: number; height: number }[] = [
  { size: 'none', width: 16, height: 12 },
  { size: 'full', width: 16, height: 12 },
  { size: 'xs', width: 16, height: 12 },
  { size: 'sm', width: 16, height: 12 },
  { size: 'md', width: 24, height: 20 },
  { size: 'lg', width: 32, height: 28 },
  { size: 'xl', width: 40, height: 36 },
];

const ON_SIZES: { size: any; side: number }[] = [
  { size: 'none', side: 16 },
  { size: 'full', side: 16 },
  { size: 'xs', side: 12 },
  { size: 'sm', side: 16 },
  { size: 'md', side: 20 },
  { size: 'lg', side: 24 },
  { size: 'xl', side: 32 },
];

describe('DasarIcon sizes with the design off', () => {
  for (const { size, width, height } of OFF_SIZES) {
    it(`gives the size name ${size} a width of ${width} and a height of ${height}`, async () => {
      await configureIconTestBed();
      const fixture = await createIcon({ size });
      const svg = iconSvg(fixture);
      expect(svg, 'a registry name must render one svg').not.toBeNull();
      expect(svg!.getAttribute('width')).toBe(String(width));
      expect(svg!.getAttribute('height')).toBe(String(height));
    });
  }

  it('gives a number size a height four less than its width', async () => {
    await configureIconTestBed();
    const fixture = await createIcon({ size: 48 });
    const svg = iconSvg(fixture);
    expect(svg, 'a registry name must render one svg').not.toBeNull();
    expect(svg!.getAttribute('width')).toBe('48');
    expect(svg!.getAttribute('height')).toBe('44');
  });
});

describe('DasarIcon sizes with the design on', () => {
  let service: any;

  beforeEach(async () => {
    await configureIconTestBed();
    service = TestBed.inject(DasarThemeService);
    setNewDesign(service, true);
  });

  afterEach(() => {
    clearNewDesign(service);
  });

  for (const { size, side } of ON_SIZES) {
    it(`gives the size name ${size} a square of ${side}`, async () => {
      const fixture = await createIcon({ size });
      const svg = iconSvg(fixture);
      expect(svg, 'a registry name must render one svg').not.toBeNull();
      expect(svg!.getAttribute('width')).toBe(String(side));
      expect(svg!.getAttribute('height')).toBe(String(side));
    });
  }

  it('gives a number size the same width and height', async () => {
    const fixture = await createIcon({ size: 48 });
    const svg = iconSvg(fixture);
    expect(svg, 'a registry name must render one svg').not.toBeNull();
    expect(svg!.getAttribute('width')).toBe('48');
    expect(svg!.getAttribute('height')).toBe('48');
  });

  it('changes the rendered size when the setting is turned on after rendering', async () => {
    setNewDesign(service, false);
    const fixture = await createIcon({ size: 'md' });
    expect(iconSvg(fixture)!.getAttribute('width')).toBe('24');
    setNewDesign(service, true);
    await fixture.whenStable();
    const svg = iconSvg(fixture)!;
    expect(svg.getAttribute('width')).toBe('20');
    expect(svg.getAttribute('height')).toBe('20');
  });
});

describe('DasarIcon attributes in both modes', () => {
  it('hides the generated svg from assistive technology by default', async () => {
    await configureIconTestBed();
    const fixture = await createIcon();
    const svg = iconSvg(fixture);
    expect(svg, 'a registry name must render one svg').not.toBeNull();
    expect(svg!.getAttribute('aria-hidden')).toBe('true');
    expect(svg!.getAttribute('focusable')).toBe('false');
  });

  it('names the svg with role img when label is set', async () => {
    await configureIconTestBed();
    const fixture = await createIcon({ label: 'Delete row' });
    const svg = iconSvg(fixture);
    expect(svg, 'a registry name must render one svg').not.toBeNull();
    expect(svg!.getAttribute('role')).toBe('img');
    expect(svg!.getAttribute('aria-hidden')).toBeNull();
    expect(accessibleName(svg!), 'the svg must carry the label as its accessible name').toBe(
      'Delete row',
    );
  });

  it('leaves the other svg attributes and paths unchanged when label is set', async () => {
    await configureIconTestBed();
    const withoutLabel = iconSvg(await createIcon())!;
    const withLabel = iconSvg(await createIcon({ label: 'Delete row' }))!;
    for (const attribute of [
      'width',
      'height',
      'viewBox',
      'fill',
      'stroke',
      'stroke-width',
      'stroke-linecap',
      'stroke-linejoin',
    ]) {
      expect(withLabel.getAttribute(attribute), `the ${attribute} attribute changed`).toBe(
        withoutLabel.getAttribute(attribute),
      );
    }
    expect(withLabel.querySelectorAll('path').length).toBe(
      withoutLabel.querySelectorAll('path').length,
    );
  });

  it('adds no attribute or element for a label with quotes and angle brackets', async () => {
    await configureIconTestBed();
    const payload = '"><script>alert(1)</script><marker id="injected"></marker>';
    const fixture = await createIcon({ label: payload });
    const root = iconRoot(fixture);
    expect(root.querySelectorAll('svg').length).toBe(1);
    expect(root.querySelector('script')).toBeNull();
    expect(root.querySelector('marker')).toBeNull();
    for (const element of Array.from(root.querySelectorAll('*'))) {
      for (const attribute of Array.from(element.attributes)) {
        expect(attribute.name.startsWith('on')).toBe(false);
      }
    }
  });
});

describe('DasarIcon color on currentColor paths', () => {
  it('reaches a registry path that paints with currentColor', async () => {
    await configureIconTestBed();
    const color = 'rgb(1, 2, 3)';
    const fixture = await createIcon({ name: 'accessible', color });
    const svg = iconSvg(fixture);
    expect(svg, 'the accessible icon must render one svg').not.toBeNull();
    expect(svg!.getAttribute('stroke')).toBe(color);
    const stuck = currentColorFillsWithoutTheInput(svg!, color);
    expect(
      stuck,
      `these elements still paint with the inherited color instead of the color input: ${stuck.join(', ')}`,
    ).toEqual([]);
  });
});

describe('DasarIcon unknown name', () => {
  it('renders nothing for a name that is not in the registry', async () => {
    await configureIconTestBed();
    const fixture = await createIcon({ name: 'not-a-real-icon-name' });
    expect(iconSvg(fixture)).toBeNull();
  });

  it('warns once in development mode for an unknown name', async () => {
    await configureIconTestBed();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      const fixture = await createIcon({ name: 'not-a-real-icon-name' });
      fixture.detectChanges();
      fixture.detectChanges();
      expect(warn.mock.calls.length, 'an unknown icon name must warn exactly once').toBe(1);
      expect(error.mock.calls.length, 'an unknown icon name must not log an error').toBe(0);
    } finally {
      warn.mockRestore();
      error.mockRestore();
    }
  });

  it('reports nothing for a name that is in the registry', async () => {
    await configureIconTestBed();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      await createIcon({ name: 'a-b' });
      expect(warn.mock.calls.length, 'a known icon name must not warn').toBe(0);
      expect(error.mock.calls.length, 'a known icon name must not log an error').toBe(0);
    } finally {
      warn.mockRestore();
      error.mockRestore();
    }
  });
});

describe('DasarIcon icon-class and icon-style', () => {
  const themeProvider = (componentConfig: any): Provider => ({
    provide: DASAR_THEME_PROVIDER,
    useValue: { componentConfig } as any,
  });

  it('adds the icon-class value to the icon wrapper', async () => {
    await configureIconTestBed();
    const fixture = await createIcon({ 'icon-class': 'app-one app-two' });
    const wrapper = iconWrapper(fixture);
    expect(wrapper, 'the icon renders a wrapper with the dasar-icon class').not.toBeNull();
    expect(wrapper!.classList.contains('app-one')).toBe(true);
    expect(wrapper!.classList.contains('app-two')).toBe(true);
  });

  it('applies the icon-style value to the icon wrapper', async () => {
    await configureIconTestBed();
    const fixture = await createIcon({ 'icon-style': { height: '30px' } });
    const wrapper = iconWrapper(fixture);
    expect(wrapper, 'the icon renders a wrapper with the dasar-icon class').not.toBeNull();
    expect(wrapper!.style.height).toBe('30px');
  });

  it('reads iconClass from the provider component config', async () => {
    await configureIconTestBed([themeProvider({ icon: { iconClass: 'from-provider-config' } })]);
    const fixture = await createIcon();
    const wrapper = iconWrapper(fixture);
    expect(wrapper, 'the icon renders a wrapper with the dasar-icon class').not.toBeNull();
    expect(wrapper!.classList.contains('from-provider-config')).toBe(true);
  });

  it('reads iconStyle from the provider component config', async () => {
    await configureIconTestBed([themeProvider({ icon: { iconStyle: { height: '26px' } } })]);
    const fixture = await createIcon();
    const wrapper = iconWrapper(fixture);
    expect(wrapper, 'the icon renders a wrapper with the dasar-icon class').not.toBeNull();
    expect(wrapper!.style.height).toBe('26px');
  });

  it('gives the icon-class input priority over the config key', async () => {
    await configureIconTestBed([themeProvider({ icon: { iconClass: 'from-provider-config' } })]);
    const fixture = await createIcon({ 'icon-class': 'from-input' });
    const wrapper = iconWrapper(fixture);
    expect(wrapper, 'the icon renders a wrapper with the dasar-icon class').not.toBeNull();
    expect(wrapper!.classList.contains('from-input')).toBe(true);
    expect(wrapper!.classList.contains('from-provider-config')).toBe(false);
  });

  it('keeps a class the app writes on the host', async () => {
    await TestBed.configureTestingModule({ imports: [IconAppClassHost] }).compileComponents();
    const fixture = TestBed.createComponent(IconAppClassHost);
    fixture.detectChanges();
    const host = fixture.nativeElement.querySelector('dasar-icon') as HTMLElement;
    expect(host.classList.contains('app-owned')).toBe(true);
    expect(host.classList.contains('dasar-icon')).toBe(true);
  });
});

describe('DasarIcon icon theme group', () => {
  let service: DasarThemeService;
  let rootVariablesBefore: Set<string>;

  beforeEach(async () => {
    await configureIconTestBed();
    service = TestBed.inject(DasarThemeService);
    rootVariablesBefore = new Set(Object.keys(customProperties(document.documentElement)));
  });

  afterEach(() => {
    const root = document.documentElement;
    for (const name of Object.keys(customProperties(root))) {
      if (!rootVariablesBefore.has(name)) {
        root.style.removeProperty(name);
      }
    }
    root.removeAttribute('data-theme');
  });

  it('sets the icon color and stroke width variables from setGlobalTheme', () => {
    service.setGlobalTheme({
      mode: 'light',
      tokens: { light: { icon: { color: 'red', strokeWidth: 4 } } },
    } as any);
    const values = customProperties(document.documentElement);
    expect(values['--dasar-icon-color'], '--dasar-icon-color is not set').toBe('red');
    expect(values['--dasar-icon-stroke-width'], '--dasar-icon-stroke-width is not set').toBe('4');
  });

  it('sets the icon color and stroke width variables from the provider tokenConfig', () => {
    const fixture = TestBed.createComponent(IconTokenHost);
    // Set before the first render: a later write to a plain field does not mark the view for check
    fixture.componentInstance.tokens = { light: { icon: { color: 'red', strokeWidth: 4 } } };
    fixture.detectChanges();
    const providerElement = fixture.nativeElement.querySelector(
      'dasar-theme-provider',
    ) as HTMLElement;
    const values = customProperties(providerElement);
    expect(values['--dasar-icon-color'], 'the provider sets no --dasar-icon-color').toBe('red');
    expect(
      values['--dasar-icon-stroke-width'],
      'the provider sets no --dasar-icon-stroke-width',
    ).toBe('4');
  });

  it('gives the explicit color input priority over the provider tokenConfig', () => {
    const fixture = TestBed.createComponent(IconTokenExplicitHost);
    fixture.detectChanges();
    const svg = fixture.nativeElement.querySelector('svg') as SVGElement | null;
    expect(svg, 'the explicit color host renders one svg').not.toBeNull();
    expect(svg!.getAttribute('stroke')).toBe('blue');
  });

  it('gives the explicit color input priority over the setting from setGlobalTheme', async () => {
    service.setGlobalTheme({
      mode: 'light',
      tokens: { light: { icon: { color: 'red', strokeWidth: 4 } } },
    } as any);
    const fixture = await createIcon({ color: 'blue' });
    const svg = iconSvg(fixture);
    expect(svg, 'a registry name must render one svg').not.toBeNull();
    expect(svg!.getAttribute('stroke')).toBe('blue');
  });
});

const fluidRules = (): CSSStyleRule[] => {
  const matches: CSSStyleRule[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRule[] = [];
    try {
      rules = Array.from(sheet.cssRules);
    } catch {
      continue;
    }
    for (const rule of rules) {
      const styleRule = rule as CSSStyleRule;
      const selector = styleRule.selectorText ?? '';
      if (selector.includes('.dasar-icon') && selector.includes('fluid')) {
        matches.push(styleRule);
      }
    }
  }
  return matches;
};

const zeroPaddingValues = (rule: CSSStyleRule): string[] => {
  const shorthand = rule.style.getPropertyValue('padding').trim();
  if (shorthand) {
    return [shorthand];
  }
  return [
    ['top', 'right', 'bottom', 'left']
      .map((side) => rule.style.getPropertyValue(`padding-${side}`).trim())
      .join(' '),
  ];
};

const isZeroPadding = (value: string): boolean =>
  value !== '' && value.split(/\s+/).every((part) => part === '0' || part === '0px');

describe('DasarIcon fluid padding', () => {
  it('declares a valid zero padding on the fluid rule', async () => {
    await configureIconTestBed();
    await createIcon({ fluid: true });
    const rules = fluidRules();
    expect(rules.length, 'the style sheet declares no .dasar-icon fluid rule').toBeGreaterThan(0);
    const values = rules.flatMap(zeroPaddingValues);
    expect(
      values.some(isZeroPadding),
      `the .dasar-icon fluid rule must set a valid zero padding and declares ${JSON.stringify(values)}`,
    ).toBe(true);
  });
});
