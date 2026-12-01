import { Component, DOCUMENT, PLATFORM_ID, isSignal, reflectComponentType } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import * as publicApi from '../../public-api';
import { DasarThemeService } from './theme.service';
import {
  DasarThemeProviderComponent,
  DASAR_THEME_PROVIDER,
} from '../components/dasar-theme-provider/dasar-theme-provider';

const marker = 'data-dasar-design';

@Component({ template: 'first render' })
class FirstRenderProbe {
  readonly markerAtConstruction = document.documentElement.getAttribute(marker);
}

describe('App-wide design setting', () => {
  let root: HTMLElement;
  let style: string | null;
  let theme: string | null;
  const addedElements: HTMLElement[] = [];

  beforeEach(() => {
    root = document.documentElement;
    style = root.getAttribute('style');
    theme = root.getAttribute('data-theme');
    root.removeAttribute(marker);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    root.removeAttribute(marker);
    if (style === null) root.removeAttribute('style');
    else root.setAttribute('style', style);
    if (theme === null) root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', theme);
    addedElements.splice(0).forEach((element) => element.remove());
  });

  function service(): any {
    return TestBed.inject(DasarThemeService) as any;
  }

  function enableRuntime(themeService: any) {
    expect(typeof themeService.setNewDesign, 'setNewDesign is missing').toBe('function');
    themeService.setNewDesign(true);
  }

  it('exposes a read only signal that is false by default without a page marker', () => {
    const setting = service().newDesign;
    expect(isSignal(setting), 'newDesign must be a signal').toBe(true);
    expect(setting()).toBe(false);
    expect(setting.set).toBeUndefined();
    expect(setting.update).toBeUndefined();
    expect(root.hasAttribute(marker)).toBe(false);
  });

  for (const platform of ['browser', 'server']) {
    it(`enables design at startup on ${platform} before a component constructs without app service injection`, () => {
      const provideDesign = (publicApi as any).provideDasarDesign;
      expect(typeof provideDesign, 'public provideDasarDesign is missing').toBe('function');
      TestBed.configureTestingModule({
        imports: [FirstRenderProbe],
        providers: [provideDesign(), { provide: PLATFORM_ID, useValue: platform }],
      });
      const fixture = TestBed.createComponent(FirstRenderProbe);
      expect(fixture.componentInstance.markerAtConstruction).toBe('on');
      expect(service().newDesign()).toBe(true);
    });
  }

  it('updates the same read only signal and adds and removes the root marker at runtime', () => {
    const themeService = service();
    const setting = themeService.newDesign;
    enableRuntime(themeService);
    expect(setting()).toBe(true);
    expect(root.getAttribute(marker)).toBe('on');
    themeService.setNewDesign(false);
    expect(setting()).toBe(false);
    expect(root.hasAttribute(marker)).toBe(false);
  });

  it('applies both true and false from setGlobalTheme', () => {
    const themeService = service();
    themeService.setGlobalTheme({ mode: 'light', newDesign: true });
    expect(root.getAttribute(marker), 'setGlobalTheme must apply newDesign true').toBe('on');
    expect(themeService.newDesign()).toBe(true);
    themeService.setGlobalTheme({ mode: 'light', newDesign: false });
    expect(root.hasAttribute(marker)).toBe(false);
    expect(themeService.newDesign()).toBe(false);
  });

  it('preserves enabled and disabled settings when the theme config omits the key', () => {
    const themeService = service();
    enableRuntime(themeService);
    themeService.setGlobalTheme({ mode: 'dark' });
    expect(themeService.newDesign()).toBe(true);
    expect(root.getAttribute(marker)).toBe('on');
    themeService.setNewDesign(false);
    themeService.setGlobalTheme({ mode: 'light' });
    expect(themeService.newDesign()).toBe(false);
    expect(root.hasAttribute(marker)).toBe(false);
  });

  it('keeps targetElement theme values local and the design marker on the document element only', () => {
    const target = document.createElement('section');
    const themeService = service();
    themeService.setGlobalTheme(
      {
        mode: 'dark',
        newDesign: true,
        tokens: { dark: { modal: { background: 'navy' } } },
      },
      target,
    );
    expect(target.getAttribute('data-theme')).toBe('dark');
    expect(target.style.getPropertyValue('--dasar-modal-background')).toBe('navy');
    expect(target.hasAttribute(marker)).toBe(false);
    expect(root.getAttribute(marker), 'newDesign must apply globally with targetElement').toBe(
      'on',
    );
    expect(themeService.newDesign()).toBe(true);
    themeService.setGlobalTheme({ mode: 'light', newDesign: false }, target);
    expect(root.hasAttribute(marker)).toBe(false);
    expect(target.hasAttribute(marker)).toBe(false);
  });

  it('writes and removes the server marker through the injected document', () => {
    const serverDocument = document.implementation.createHTMLDocument('server');
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: DOCUMENT, useValue: serverDocument },
      ],
    });
    const themeService = service();
    themeService.setGlobalTheme({
      mode: 'dark',
      newDesign: true,
      tokens: { dark: { modal: { background: 'navy' } } },
    });
    expect(
      serverDocument.documentElement.getAttribute(marker),
      'server document marker is missing',
    ).toBe('on');
    expect(root.hasAttribute(marker)).toBe(false);
    expect(themeService.newDesign()).toBe(true);
    expect(serverDocument.documentElement.hasAttribute('data-theme')).toBe(false);
    expect(serverDocument.documentElement.style.length).toBe(0);
    themeService.setGlobalTheme({ mode: 'light', newDesign: false });
    expect(serverDocument.documentElement.hasAttribute(marker)).toBe(false);
    expect(themeService.newDesign()).toBe(false);
  });

  it('places the marker above popup content appended directly to the body', () => {
    enableRuntime(service());
    const popup = document.createElement('div');
    addedElements.push(popup);
    document.body.appendChild(popup);
    expect(popup.closest(`[${marker}="on"]`)).toBe(root);
    expect(document.body.hasAttribute(marker)).toBe(false);
    expect(popup.hasAttribute(marker)).toBe(false);
  });

  it('keeps existing browser theme config and target behaviour', () => {
    const target = document.createElement('section');
    const themeService = service();
    const config = { mode: 'dark' as const, tokens: { dark: { modal: { background: 'navy' } } } };
    themeService.setGlobalTheme(config, target);
    expect(target.getAttribute('data-theme')).toBe('dark');
    expect(target.style.getPropertyValue('--dasar-modal-background')).toBe('navy');
    expect(themeService.rawThemeVariable()).toEqual(config);
    themeService.setGlobalTheme({ mode: 'light' }, target);
    expect(target.hasAttribute('data-theme')).toBe(false);
    expect(root.hasAttribute(marker)).toBe(false);
  });

  it('keeps the server early return for current theme values and publishes the config', () => {
    const serverDocument = document.implementation.createHTMLDocument('server');
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: DOCUMENT, useValue: serverDocument },
      ],
    });
    const themeService = service();
    const config = { mode: 'dark' as const, tokens: { dark: { modal: { background: 'navy' } } } };
    themeService.setGlobalTheme(config);
    expect(serverDocument.documentElement.hasAttribute('data-theme')).toBe(false);
    expect(serverDocument.documentElement.style.length).toBe(0);
    expect(themeService.rawThemeVariable()).toEqual(config);
  });

  it('keeps existing theme provider startup config behaviour', () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DASAR_THEME_PROVIDER,
          useValue: {
            mode: 'dark',
            componentConfig: { common: { size: 'sm' } },
            tokenConfig: { dark: { modal: { background: 'navy' } } },
          },
        },
      ],
    });
    const config = service().themeVariable();
    expect(config.mode).toBe('dark');
    expect(config.components.common.size).toBe('sm');
    expect(root.style.getPropertyValue('--dasar-modal-background')).toBe('navy');
  });

  it('keeps the setting out of the local theme provider inputs', () => {
    const inputs = reflectComponentType(DasarThemeProviderComponent)!.inputs;
    expect(
      inputs.some((input) => /newDesign|new-design/.test(input.propName + input.templateName)),
    ).toBe(false);
  });
});
