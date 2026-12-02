import { InjectionToken, computed, inject, signal } from '@angular/core';

import { DASAR_THEME_PROVIDER } from '../components/dasar-theme-provider/dasar-theme-provider';
import { DasarThemeService } from '../services/theme.service';

export type DasarStyleKey = 'radius' | 'size';

/** What a card, modal, drawer or alert hands to the components inside it */
export interface DasarParentStyle {
  passedStyle(key: DasarStyleKey): unknown;
}

export const DASAR_PARENT_STYLE = new InjectionToken<DasarParentStyle>('DASAR_PARENT_STYLE');

const ownValues = new WeakMap<object, Map<DasarStyleKey, () => unknown>>();

/**
 * Makes `radius` and `size` follow the nearest parent while the new design is on. Order: own
 * input, then parent, then app config, then default. Use it as the last field of the class, so
 * the inputs already hold their config or default value.
 *
 * The result is what this component passes on when it is a parent itself. Only a value that was
 * set counts: on its own input, on an outer parent, or in app config for `configKey`. A key that
 * is not in `options.passes`, such as the alert size, is left to the outer parent. Keys outside
 * `options.config` are never read from app config, because that key means something else there
 */
export function followParentStyle(
  host: object,
  configKey: string,
  keys: DasarStyleKey[],
  options: { passes?: DasarStyleKey[]; config?: DasarStyleKey[] } = {},
): DasarParentStyle {
  const passes = options.passes ?? keys;
  const configured = options.config ?? passes;
  const parent = inject(DASAR_PARENT_STYLE, { optional: true, skipSelf: true });
  const provider = inject(DASAR_THEME_PROVIDER, { optional: true });
  const service = inject(DasarThemeService, { optional: true });
  const owned = new Map<DasarStyleKey, () => unknown>();
  ownValues.set(host, owned);

  // A test double for the theme service may lack these, so each call is guarded
  const inherited = (key: DasarStyleKey): unknown =>
    service?.newDesign?.() ? parent?.passedStyle(key) : undefined;

  for (const key of keys) {
    const fallback = (host as Record<string, unknown>)[key];
    const own = signal<unknown>(undefined);
    const value = computed(() => own() ?? inherited(key) ?? fallback);
    owned.set(key, own);
    Object.defineProperty(host, key, {
      configurable: true,
      enumerable: true,
      get: () => value(),
      set: (next: unknown) => own.set(next),
    });
  }

  const fromConfig = (key: DasarStyleKey): unknown =>
    !configured.includes(key)
      ? undefined
      : ((provider?.componentConfig as any)?.[configKey]?.[key] ??
        (service?.rawThemeVariable?.()?.components as any)?.[configKey]?.[key]);

  return {
    passedStyle: (key) => {
      if (!passes.includes(key)) return parent?.passedStyle(key);
      return owned.get(key)?.() ?? parent?.passedStyle(key) ?? fromConfig(key);
    },
  };
}

/** The value set on the component itself, without parent, config or default */
export function ownStyleValue<T>(host: object, key: DasarStyleKey): T | undefined {
  return ownValues.get(host)?.get(key)?.() as T | undefined;
}
