import {
  designMap,
  iconMap,
  datepickerMap,
  calendarMap,
  dividerMap,
  summaryCardMap,
  alertMap,
  checkboxMap,
  radioMap,
  selectMap,
  buttonMap,
  buttonGroupMap,
  rippleMap,
  commonMap,
  inputMap,
  textareaMap,
  sliderMap,
  pinMap,
  toggleMap,
  tooltipMap,
  chipMap,
  cardMap,
  menuMap,
  listMap,
  paginationMap,
  switchMap,
  skeletonMap,
  tableMap,
  tabsMap,
  overlayMap,
  modalMap,
  drawerMap,
  splitMap,
  toastMap,
  treeMap,
} from '../../services/theme.service';
import {
  InjectionToken,
  SimpleChanges,
  ElementRef,
  forwardRef,
  Component,
  OnChanges,
  Input,
  ViewChild,
  inject,
  effect,
  signal,
} from '@angular/core';
import {
  DasarComponentConfig,
  DasarThemeConfig,
  DasarThemeColors,
  DasarThemeMode,
  DasarThemeCommon,
} from '@models/theme.model';
import { dasarVariables, dasarVariablesTypography } from '../../styles/theme';
import { CommonModule } from '@angular/common';

export const DASAR_THEME_PROVIDER = new InjectionToken<DasarThemeProviderComponent>(
  'DASAR_THEME_PROVIDER',
);
export const defaultLightCommonTokens: DasarThemeCommon = {
  ...dasarVariablesTypography,
  primaryColor: dasarVariables.colors.primary.base,
  primaryHoverColor: dasarVariables.colors.primary[700],
  primaryActiveColor: dasarVariables.colors.primary[800],
  primarySurfaceColor: dasarVariables.colors.primary[50],
  textPrimaryColor: dasarVariables.colors.neutral[900],
  textSecondaryColor: dasarVariables.colors.neutral[500],
  textDisabledColor: dasarVariables.colors.neutral[400],
  textInverseColor: dasarVariables.colors.neutral[50],
  bgWindowColor: dasarVariables.colors.neutral[50],
  bgDefaultColor: dasarVariables.colors.neutral[50],
  bgSurfaceColor: dasarVariables.colors.neutral[50],
  bgHoverColor: dasarVariables.colors.neutral[100],
  borderSubtleColor: dasarVariables.colors.neutral[200],
  borderStrongColor: dasarVariables.colors.neutral[300],
};
export const defaultDarkCommonTokens: DasarThemeCommon = {
  ...dasarVariablesTypography,
  primaryColor: dasarVariables.colors.primary[300],
  primaryHoverColor: dasarVariables.colors.primary[200],
  primaryActiveColor: dasarVariables.colors.primary[100],
  primarySurfaceColor: 'rgba(96, 165, 250, 0.1)',
  textPrimaryColor: dasarVariables.colors.neutral[50],
  textSecondaryColor: dasarVariables.colors.neutral[300],
  textDisabledColor: dasarVariables.colors.neutral[500],
  textInverseColor: dasarVariables.colors.neutral[900],
  bgWindowColor: dasarVariables.colors.neutral[900],
  bgDefaultColor: dasarVariables.colors.neutral[900],
  bgSurfaceColor: dasarVariables.colors.neutral[800],
  bgHoverColor: dasarVariables.colors.neutral[700],
  borderSubtleColor: dasarVariables.colors.neutral[700],
  borderStrongColor: dasarVariables.colors.neutral[700],
};

@Component({
  imports: [CommonModule],
  selector: 'dasar-theme-provider',
  standalone: true,
  host: {
    '[attr.data-theme]': 'activeMode()',
  },
  template: `
    <div class="dasar-theme-wrapper" [ngClass]="wrapperClass" [ngStyle]="wrapperStyle" #wrapper>
      <ng-content></ng-content>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
        padding: 0;
        margin: 0;
      }
      .dasar-theme-wrapper {
        background-color: var(--dasar-theme-bg-window-color);
        font-weight: var(--dasar-font-weight-regular);
        line-height: var(--dasar-line-height-normal);
        font-size: var(--dasar-font-size-base);
        color: var(--dasar-theme-text-color);
        font-family: var(--dasar-font-sans);
        transition: background-color 0.3s ease;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        display: block;
        height: 100%;
        padding: 0;
        margin: 0;
      }
      :host-context(:where([data-dasar-design='on'])) .dasar-theme-wrapper {
        transition-duration: var(--dasar-ds-duration-250);
        --dasar-theme-text-secondary-color: var(--dasar-ds-text-secondary-color);
        --dasar-theme-text-primary-accent-color: var(--dasar-ds-text-primary-accent-color);
      }
      @media (prefers-reduced-motion: reduce) {
        :host .dasar-theme-wrapper {
          transition: none;
        }
      }
    `,
  ],
  providers: [
    {
      provide: DASAR_THEME_PROVIDER,
      useExisting: forwardRef(() => DasarThemeProviderComponent),
    },
  ],
})
export class DasarThemeProviderComponent implements OnChanges {
  private parentProvider = inject(DASAR_THEME_PROVIDER, { optional: true, skipSelf: true });
  public activeMode = signal<DasarThemeMode>('light');
  private previouslyInjectedVars: string[] = [];
  private previouslyInjectedPaletteVars: string[] = [];

  @Input('wrapper-class') wrapperClass = '';
  @Input('wrapper-style') wrapperStyle: Record<string, string | number | null> | null = null;

  @Input() componentConfig?: DasarComponentConfig;
  @Input() tokenConfig?: DasarThemeConfig['tokens'];
  @Input() colorConfig?: DasarThemeConfig['colors'];
  private readonly ownMode = signal<DasarThemeMode | undefined>(undefined);

  /**
   * Light or dark. A provider inside another provider follows the parent unless it sets its own
   * mode, and a top-level provider falls back to light.
   */
  @Input()
  set mode(value: DasarThemeMode | undefined) {
    this.ownMode.set(value);
  }
  get mode(): DasarThemeMode | undefined {
    return this.ownMode();
  }

  constructor(private el: ElementRef) {
    if (this.parentProvider) {
      effect(() => {
        const ownMode = this.ownMode();
        const hostElement = this.el.nativeElement;
        this.activeMode.set(ownMode ?? this.parentProvider!.activeMode());
        this.applyTokenConfig(hostElement);
      });
    }
  }

  get elementRef(): ElementRef<HTMLElement> {
    return this.el;
  }

  @ViewChild('wrapper', { static: true }) private wrapperRef!: ElementRef<HTMLElement>;

  get wrapperElement(): HTMLElement {
    return this.wrapperRef?.nativeElement ?? this.el.nativeElement;
  }

  ngOnChanges(changes: SimpleChanges) {
    const hostElement = this.el.nativeElement;
    if (changes['mode'] && !this.parentProvider) {
      this.activeMode.set(this.mode ?? 'light');
      this.applyTokenConfig(hostElement);
    }
    if (changes['tokenConfig']) {
      this.applyTokenConfig(hostElement);
    }
    if (changes['colorConfig']) {
      this.applyColors(hostElement);
    }
  }

  public getResolvedCommonTokens(mode: DasarThemeMode): DasarThemeCommon {
    const baseCommonTokens = mode === 'light' ? defaultLightCommonTokens : defaultDarkCommonTokens;
    const overrideCommonTokens = this.tokenConfig?.[mode]?.common || {};
    return { ...baseCommonTokens, ...overrideCommonTokens };
  }

  private applyTokenConfig(hostElement: any) {
    this.applyColors(hostElement);
    this.previouslyInjectedVars.forEach((cssVar) => {
      hostElement.style.removeProperty(cssVar);
    });
    this.previouslyInjectedVars = [];

    const currentMode = this.activeMode();
    const designTokens = this.tokenConfig?.[currentMode]?.design;
    if (designTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: designTokens,
        dictionary: designMap,
      });
    }

    const baseCommonTokens = this.parentProvider
      ? this.parentProvider.getResolvedCommonTokens(currentMode)
      : currentMode === 'light'
        ? defaultLightCommonTokens
        : defaultDarkCommonTokens;
    const overrideCommonTokens = this.tokenConfig?.[currentMode]?.common || {};
    const commonTokens = { ...baseCommonTokens, ...overrideCommonTokens };
    hostElement.style.setProperty('--dasar-theme-text-color', commonTokens.textPrimaryColor);
    this.previouslyInjectedVars.push('--dasar-theme-text-color');
    if (commonTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: commonTokens,
        dictionary: commonMap,
      });
    }

    const iconTokens = this.tokenConfig?.[currentMode]?.icon || this.tokenConfig?.light?.icon;
    if (iconTokens) {
      this.injectMappedTokens({ element: hostElement, payload: iconTokens, dictionary: iconMap });
    }
    const buttonTokens = this.tokenConfig?.[currentMode]?.button || this.tokenConfig?.light?.button;
    if (buttonTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: buttonTokens,
        dictionary: buttonMap,
      });
    }
    const rippleTokens = this.tokenConfig?.[currentMode]?.ripple || this.tokenConfig?.light?.ripple;
    if (rippleTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: rippleTokens,
        dictionary: rippleMap,
      });
    }
    const buttonGroupTokens =
      this.tokenConfig?.[currentMode]?.buttonGroup || this.tokenConfig?.light?.buttonGroup;
    if (buttonGroupTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: buttonGroupTokens,
        dictionary: buttonGroupMap,
      });
    }
    const inputTokens = this.tokenConfig?.[currentMode]?.input || this.tokenConfig?.light?.input;
    if (inputTokens) {
      this.injectMappedTokens({ element: hostElement, payload: inputTokens, dictionary: inputMap });
    }
    const textareaTokens =
      this.tokenConfig?.[currentMode]?.textarea || this.tokenConfig?.light?.textarea;
    if (textareaTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: textareaTokens,
        dictionary: textareaMap,
      });
    }
    const sliderTokens = this.tokenConfig?.[currentMode]?.slider || this.tokenConfig?.light?.slider;
    if (sliderTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: sliderTokens,
        dictionary: sliderMap,
      });
    }
    const pinTokens = this.tokenConfig?.[currentMode]?.pin || this.tokenConfig?.light?.pin;
    if (pinTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: pinTokens,
        dictionary: pinMap,
      });
    }
    const toggleTokens = this.tokenConfig?.[currentMode]?.toggle || this.tokenConfig?.light?.toggle;
    if (toggleTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: toggleTokens,
        dictionary: toggleMap,
      });
    }
    const tooltipTokens =
      this.tokenConfig?.[currentMode]?.tooltip || this.tokenConfig?.light?.tooltip;
    if (tooltipTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: tooltipTokens,
        dictionary: tooltipMap,
      });
    }
    const calendarTokens =
      this.tokenConfig?.[currentMode]?.calendar || this.tokenConfig?.light?.calendar;
    if (calendarTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: calendarTokens,
        dictionary: calendarMap,
      });
    }
    const datepickerTokens =
      this.tokenConfig?.[currentMode]?.datepicker || this.tokenConfig?.light?.datepicker;
    if (datepickerTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: datepickerTokens,
        dictionary: datepickerMap,
      });
    }
    const chipTokens = this.tokenConfig?.[currentMode]?.chip || this.tokenConfig?.light?.chip;
    if (chipTokens) {
      this.injectMappedTokens({ element: hostElement, payload: chipTokens, dictionary: chipMap });
    }
    const dividerTokens =
      this.tokenConfig?.[currentMode]?.divider || this.tokenConfig?.light?.divider;
    if (dividerTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: dividerTokens,
        dictionary: dividerMap,
      });
    }
    const summaryCardTokens =
      this.tokenConfig?.[currentMode]?.summaryCard || this.tokenConfig?.light?.summaryCard;
    if (summaryCardTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: summaryCardTokens,
        dictionary: summaryCardMap,
      });
    }
    const alertTokens = this.tokenConfig?.[currentMode]?.alert || this.tokenConfig?.light?.alert;
    if (alertTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: alertTokens,
        dictionary: alertMap,
      });
    }
    const checkboxTokens =
      this.tokenConfig?.[currentMode]?.checkbox || this.tokenConfig?.light?.checkbox;
    if (checkboxTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: checkboxTokens,
        dictionary: checkboxMap,
      });
    }
    const radioTokens = this.tokenConfig?.[currentMode]?.radio || this.tokenConfig?.light?.radio;
    if (radioTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: radioTokens,
        dictionary: radioMap,
      });
    }

    const selectTokens = this.tokenConfig?.[currentMode]?.select || this.tokenConfig?.light?.select;
    if (selectTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: selectTokens,
        dictionary: selectMap,
      });
    }
    const cardTokens = this.tokenConfig?.[currentMode]?.card || this.tokenConfig?.light?.card;
    if (cardTokens) {
      this.injectMappedTokens({ element: hostElement, payload: cardTokens, dictionary: cardMap });
    }

    const menuTokens = this.tokenConfig?.[currentMode]?.menu || this.tokenConfig?.light?.menu;
    if (menuTokens) {
      this.injectMappedTokens({ element: hostElement, payload: menuTokens, dictionary: menuMap });
    }

    const listTokens = this.tokenConfig?.[currentMode]?.list || this.tokenConfig?.light?.list;
    if (listTokens) {
      this.injectMappedTokens({ element: hostElement, payload: listTokens, dictionary: listMap });
    }

    const paginationTokens =
      this.tokenConfig?.[currentMode]?.pagination || this.tokenConfig?.light?.pagination;
    if (paginationTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: paginationTokens,
        dictionary: paginationMap,
      });
    }

    const switchTokens = this.tokenConfig?.[currentMode]?.switch || this.tokenConfig?.light?.switch;
    if (switchTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: switchTokens,
        dictionary: switchMap,
      });
    }

    const tabsTokens = this.tokenConfig?.[currentMode]?.tabs || this.tokenConfig?.light?.tabs;
    if (tabsTokens) {
      this.injectMappedTokens({ element: hostElement, payload: tabsTokens, dictionary: tabsMap });
    }
    const skeletonTokens =
      this.tokenConfig?.[currentMode]?.skeleton || this.tokenConfig?.light?.skeleton;
    if (skeletonTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: skeletonTokens,
        dictionary: skeletonMap,
      });
    }

    const tableTokens = this.tokenConfig?.[currentMode]?.table || this.tokenConfig?.light?.table;
    if (tableTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: tableTokens,
        dictionary: tableMap,
      });
    }

    const overlayTokens =
      this.tokenConfig?.[currentMode]?.overlay || this.tokenConfig?.light?.overlay;
    if (overlayTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: overlayTokens,
        dictionary: overlayMap,
      });
    }

    const modalTokens = this.tokenConfig?.[currentMode]?.modal || this.tokenConfig?.light?.modal;
    if (modalTokens) {
      this.injectMappedTokens({ element: hostElement, payload: modalTokens, dictionary: modalMap });
    }

    const drawerTokens = this.tokenConfig?.[currentMode]?.drawer || this.tokenConfig?.light?.drawer;
    if (drawerTokens) {
      this.injectMappedTokens({
        element: hostElement,
        payload: drawerTokens,
        dictionary: drawerMap,
      });
    }

    const toastTokens = this.tokenConfig?.[currentMode]?.toast || this.tokenConfig?.light?.toast;
    if (toastTokens) {
      this.injectMappedTokens({ element: hostElement, payload: toastTokens, dictionary: toastMap });
    }

    const splitTokens = this.tokenConfig?.[currentMode]?.split || this.tokenConfig?.light?.split;
    if (splitTokens) {
      this.injectMappedTokens({ element: hostElement, payload: splitTokens, dictionary: splitMap });
    }

    const treeTokens = this.tokenConfig?.[currentMode]?.tree || this.tokenConfig?.light?.tree;
    if (treeTokens) {
      this.injectMappedTokens({ element: hostElement, payload: treeTokens, dictionary: treeMap });
    }
  }

  private injectMappedTokens(params: {
    dictionary: Record<string, string>;
    removable?: boolean;
    element: HTMLElement;
    payload: any;
  }) {
    const removable = params.removable ?? true;
    Object.entries(params.payload).forEach(([key, value]) => {
      const cssVar = params.dictionary[key];
      if (cssVar && value !== undefined && value !== null) {
        params.element.style.setProperty(cssVar, String(value));
        if (removable) {
          this.previouslyInjectedVars.push(cssVar);
        }
      }
    });
  }

  private applyColors(element: HTMLElement) {
    this.previouslyInjectedPaletteVars.forEach((cssVar) => element.style.removeProperty(cssVar));
    this.previouslyInjectedPaletteVars = [];
    if (this.colorConfig) this.injectColors(element, this.colorConfig);
  }

  private injectColors(element: HTMLElement, colors: DasarThemeColors) {
    Object.entries(colors).forEach(([paletteName, shades]) => {
      if (shades && typeof shades === 'object') {
        Object.entries(shades).forEach(([shadeKey, value]) => {
          if (value !== undefined && value !== null) {
            const cssVar = `--dasar-${paletteName}-${shadeKey}`;
            element.style.setProperty(cssVar, String(value));
            this.previouslyInjectedPaletteVars.push(cssVar);
          }
        });
      }
    });
  }
}
