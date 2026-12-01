import { TestBed } from '@angular/core/testing';
import { DasarThemeService } from './theme.service';
import { DasarThemeProviderComponent } from '../components/dasar-theme-provider/dasar-theme-provider';

const variables: Record<string, string> = {
  space4: 'space-4',
  space8: 'space-8',
  space16: 'space-16',
  space24: 'space-24',
  space32: 'space-32',
  space48: 'space-48',
  space64: 'space-64',
  radius0: 'radius-0',
  radius4: 'radius-4',
  radius8: 'radius-8',
  radius12: 'radius-12',
  radius16: 'radius-16',
  radius24: 'radius-24',
  radius32: 'radius-32',
  radiusFull: 'radius-full',
  fontSize12: 'font-size-12',
  fontSize14: 'font-size-14',
  fontSize16: 'font-size-16',
  fontSize20: 'font-size-20',
  fontSize24: 'font-size-24',
  fontSize32: 'font-size-32',
  fontSize48: 'font-size-48',
  lineHeight12: 'line-height-12',
  lineHeight14: 'line-height-14',
  lineHeight16: 'line-height-16',
  lineHeight20: 'line-height-20',
  lineHeight24: 'line-height-24',
  lineHeight32: 'line-height-32',
  lineHeight48: 'line-height-48',
  elevation1: 'elevation-1',
  elevation2: 'elevation-2',
  elevation3: 'elevation-3',
  duration150: 'duration-150',
  duration250: 'duration-250',
  easing: 'easing',
  targetMin: 'target-min',
  focusRingWidth: 'focus-ring-width',
  focusRingOffset: 'focus-ring-offset',
  focusRingColor: 'focus-ring-color',
  textSecondaryColor: 'text-secondary-color',
  textPrimaryAccentColor: 'text-primary-accent-color',
  textSuccessColor: 'text-success-color',
  textDangerColor: 'text-danger-color',
  textWarningColor: 'text-warning-color',
  controlBorderColor: 'control-border-color',
};
const values = Object.fromEntries(Object.keys(variables).map((key, i) => [key, String(i + 1)]));

describe('Design theme group', () => {
  for (const mode of ['light', 'dark'] as const) {
    it(`maps every design key through setGlobalTheme in ${mode}`, () => {
      const element = document.createElement('div');
      TestBed.inject(DasarThemeService).setGlobalTheme(
        { mode, tokens: { [mode]: { design: values } } } as any,
        element,
      );
      for (const [key, variable] of Object.entries(variables)) {
        expect(element.style.getPropertyValue('--dasar-ds-' + variable), key).toBe(values[key]);
      }
    });
    it(`maps every design key through tokenConfig in ${mode} and removes the group`, () => {
      const fixture = TestBed.createComponent(DasarThemeProviderComponent);
      fixture.componentRef.setInput('mode', mode);
      fixture.componentRef.setInput('tokenConfig', { [mode]: { design: values } });
      fixture.detectChanges();
      const element: HTMLElement = fixture.nativeElement;
      for (const [key, variable] of Object.entries(variables)) {
        expect(element.style.getPropertyValue('--dasar-ds-' + variable), key).toBe(values[key]);
      }
      fixture.componentRef.setInput('tokenConfig', {});
      fixture.detectChanges();
      for (const variable of Object.values(variables)) {
        expect(element.style.getPropertyValue('--dasar-ds-' + variable)).toBe('');
      }
    });
  }
  it('does not write design defaults through either API', () => {
    const element = document.createElement('div');
    TestBed.inject(DasarThemeService).setGlobalTheme({ mode: 'light' }, element);
    const fixture = TestBed.createComponent(DasarThemeProviderComponent);
    fixture.detectChanges();
    for (const variable of Object.values(variables)) {
      expect(element.style.getPropertyValue('--dasar-ds-' + variable)).toBe('');
      expect(fixture.nativeElement.style.getPropertyValue('--dasar-ds-' + variable)).toBe('');
    }
  });
  it('keeps light and dark separate without a dark fallback through either API', () => {
    const service = TestBed.inject(DasarThemeService);
    const element = document.createElement('div');
    const tokens = {
      light: { design: { space16: '17px', textSecondaryColor: '#123456' } },
      dark: { design: { space16: '19px' } },
    };
    service.setGlobalTheme({ mode: 'dark', tokens } as any, element);
    expect(element.style.getPropertyValue('--dasar-ds-space-16')).toBe('19px');
    expect(element.style.getPropertyValue('--dasar-ds-text-secondary-color')).toBe('');
    const fixture = TestBed.createComponent(DasarThemeProviderComponent);
    fixture.componentRef.setInput('tokenConfig', tokens);
    fixture.detectChanges();
    expect(fixture.nativeElement.style.getPropertyValue('--dasar-ds-space-16')).toBe('17px');
    fixture.componentRef.setInput('mode', 'dark');
    fixture.detectChanges();
    expect(fixture.nativeElement.style.getPropertyValue('--dasar-ds-space-16')).toBe('19px');
    expect(fixture.nativeElement.style.getPropertyValue('--dasar-ds-text-secondary-color')).toBe(
      '',
    );
    fixture.componentRef.setInput('tokenConfig', { light: tokens.light });
    fixture.detectChanges();
    expect(fixture.nativeElement.style.getPropertyValue('--dasar-ds-space-16')).toBe('');
    const fresh = document.createElement('div');
    service.setGlobalTheme({ mode: 'dark', tokens: { light: tokens.light } } as any, fresh);
    expect(fresh.style.getPropertyValue('--dasar-ds-space-16')).toBe('');
  });
});
