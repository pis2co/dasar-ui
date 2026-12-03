import { TestBed } from '@angular/core/testing';
import { DasarThemeService, drawerMap } from '../../services/theme.service';

/**
 * Case D14 of the Drawer test list in CONTRACTS.md and the Theme keys section
 *
 * The drawer radius reaches the stylesheet as `--dasar-drawer-radius` through `drawerMap`. The key
 * is read from the map and from the root style that the service writes, so a missing map entry and
 * a missing injection both fail on an assertion that names them
 *
 * An interface field cannot be observed at runtime, so the optional `DasarThemeDrawer.radius` type
 * is covered by the map and injection tests here
 *
 * The theme key is added by a later task in this job, so these three assertions fail until that task
 * lands and no other failure in this file is expected
 */

const root = (): HTMLElement => document.documentElement;

type ThemeConfig = Parameters<DasarThemeService['setGlobalTheme']>[0];

/**
 * The radius key does not exist in the token type yet, so the config is written loosely and the
 * failure comes from the map and injection assertions instead of a type error
 */
const setDrawerRadius = (mode: 'light' | 'dark', radius: string): void => {
  const config = { mode, tokens: { [mode]: { drawer: { radius } } } };
  TestBed.inject(DasarThemeService).setGlobalTheme(config as unknown as ThemeConfig);
};

const drawerVariable = (key: string): string | undefined =>
  (drawerMap as unknown as Record<string, string | undefined>)[key];

const CURRENT_MAP: Record<string, string> = {
  appearance: '--dasar-drawer-appearance',
  background: '--dasar-drawer-background',
  bodyColor: '--dasar-drawer-body-color',
  titleColor: '--dasar-drawer-title-color',
  titleFontWeight: '--dasar-drawer-title-font-weight',
  fontSize: '--dasar-drawer-font-size',
  border: '--dasar-drawer-border',
  shadow: '--dasar-drawer-shadow',
  headerBorder: '--dasar-drawer-header-border',
  headerPadding: '--dasar-drawer-header-padding',
  bodyPadding: '--dasar-drawer-body-padding',
  actionsBackground: '--dasar-drawer-actions-background',
  actionsBorder: '--dasar-drawer-actions-border',
  actionsPadding: '--dasar-drawer-actions-padding',
  actionsGap: '--dasar-drawer-actions-gap',
  animationDuration: '--dasar-drawer-animation-duration',
  resizeHandleSize: '--dasar-drawer-resize-handle-size',
  resizeHandleHoverColor: '--dasar-drawer-resize-handle-hover-color',
  elevatedBg: '--dasar-drawer-elevated-bg',
  elevatedBorder: '--dasar-drawer-elevated-border',
  elevatedShadow: '--dasar-drawer-elevated-shadow',
};

describe('Drawer radius theme key', () => {
  let service: DasarThemeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DasarThemeService);
  });

  afterEach(() => {
    root().removeAttribute('data-theme');
    root().style.removeProperty('--dasar-drawer-radius');
  });

  it('D14 maps the drawer radius key to --dasar-drawer-radius', () => {
    expect(
      drawerVariable('radius'),
      'drawerMap must map the new drawer radius key to --dasar-drawer-radius, from the Theme keys section, and this assertion fails until the theme task adds the key',
    ).toBe('--dasar-drawer-radius');
  });

  it('D14 keeps every existing drawer map entry', () => {
    for (const [key, variable] of Object.entries(CURRENT_MAP)) {
      expect(
        drawerVariable(key),
        `drawerMap must keep the ${key} entry, from the Theme keys section`,
      ).toBe(variable);
    }
  });

  it('D14 injects the light drawer radius token on the root', () => {
    setDrawerRadius('light', '20px');

    expect(
      root().style.getPropertyValue('--dasar-drawer-radius'),
      'tokens.light.drawer.radius must reach --dasar-drawer-radius through drawerMap, and this assertion fails until the theme task adds the key',
    ).toBe('20px');
  });

  it('D14 injects the dark drawer radius token on the root', () => {
    TestBed.inject(DasarThemeService).setGlobalTheme({
      mode: 'dark',
      tokens: {
        dark: { drawer: { radius: '28px' } },
        light: { drawer: { radius: '20px' } },
      },
    } as unknown as ThemeConfig);

    expect(
      root().getAttribute('data-theme'),
      'the dark mode must still be applied as it is today',
    ).toBe('dark');
    expect(
      root().style.getPropertyValue('--dasar-drawer-radius'),
      'tokens.dark.drawer.radius must reach --dasar-drawer-radius through drawerMap, and this assertion fails until the theme task adds the key',
    ).toBe('28px');
  });
});
