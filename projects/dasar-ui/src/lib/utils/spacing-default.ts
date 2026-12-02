import { computed, inject, signal } from '@angular/core';

import { DASAR_THEME_PROVIDER } from '../components/dasar-theme-provider/dasar-theme-provider';
import { DasarThemeService } from '../services/theme.service';

export type DasarSpacingType = 'relaxed' | 'normal' | 'compact';

/** Class names for a spacing value. `relaxed` is the new name of `normal`, so it keeps both classes */
export function spacingClassOf(value: unknown): string {
  return value === 'relaxed' ? 'spacing-relaxed spacing-normal' : `spacing-${String(value)}`;
}

/**
 * Makes the default `spacing` compact while the new design is on. Order: own input, then app
 * config, then the default. The default is compact with the design on and `normal` with it off,
 * so the 3.x look does not change. Use it as the last field of the class, so the input already
 * holds its config or fallback value
 */
export function followDefaultSpacing(host: object, configKey: string): void {
  const provider = inject(DASAR_THEME_PROVIDER, { optional: true });
  const service = inject(DasarThemeService, { optional: true });
  const fallback = (host as Record<string, unknown>)['spacing'];
  const own = signal<unknown>(undefined);

  // A test double for the theme service may lack these, so each call is guarded
  const configured = (): unknown =>
    (provider?.componentConfig as any)?.[configKey]?.spacing ??
    (service?.rawThemeVariable?.()?.components as any)?.[configKey]?.spacing;

  const value = computed(
    () => own() ?? configured() ?? (service?.newDesign?.() ? 'compact' : fallback),
  );
  Object.defineProperty(host, 'spacing', {
    configurable: true,
    enumerable: true,
    get: () => value(),
    set: (next: unknown) => own.set(next),
  });
}
