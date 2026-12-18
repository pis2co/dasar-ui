import { followParentStyle } from '../../utils/parent-style';
import {
  ViewEncapsulation,
  booleanAttribute,
  HostBinding,
  TemplateRef,
  Component,
  Directive,
  ElementRef,
  inject,
  input,
  signal,
  Input,
} from '@angular/core';
import { DASAR_THEME_PROVIDER } from '../dasar-theme-provider/dasar-theme-provider';
import { ClassType, ScaleAttributeType, StyleType } from '../../models/type.model';
import { parseClassesToArray, resolveThemeDefault } from '../../utils/common';
import { DasarThemeService } from '../../services/theme.service';
import { CommonModule } from '@angular/common';
import { NgpButton } from 'ng-primitives/button';
import { attrBinding } from 'ng-primitives/state';
import { injectTooltipTriggerState } from 'ng-primitives/tooltip';
import { DasarTooltip, DasarTooltipPlacementType } from '../dasar-tooltip/dasar-tooltip';

// Exported only because the library build requires it, not part of the public API
@Directive({ selector: '[dasarButtonDescription]' })
export class DasarButtonDescription {
  readonly description = input<string | undefined>(undefined, { alias: 'dasarButtonDescription' });
  private readonly trigger = injectTooltipTriggerState();

  constructor() {
    // Register after the tooltip binding so it cannot erase the supplied description
    attrBinding(inject(ElementRef), 'aria-describedby', () => {
      const state = this.trigger();
      const overlayDescription = state.overlay()?.ariaDescribedBy();
      const tooltipId = !state.disabled() && state.open()
        ? overlayDescription
        : undefined;
      return [this.description(), tooltipId].filter(Boolean).join(' ') || null;
    });
  }
}

export type DasarButtonSizeType = Extract<ScaleAttributeType, 'xs' | 'sm' | 'md' | 'lg' | 'xl'>;
export type DasarButtonVariantType =
  'primary' | 'success' | 'warning' | 'danger' | 'secondary' | 'ghost';
export type DasarButtonAppearanceType = 'solid' | 'subtle' | 'outline' | 'elevated' | 'pressed' | 'borderless';
export type DasarButtonType = 'button' | 'submit' | 'reset';
export type DasarButtonRadiusType = ScaleAttributeType;

export interface DasarButtonConfig {
  appearance?: DasarButtonAppearanceType;
  variant?: DasarButtonVariantType;
  radius?: DasarButtonRadiusType;
  size?: DasarButtonSizeType;
  buttonStyle?: StyleType;
  buttonClass?: ClassType;
  type?: DasarButtonType;
  fullWidth?: boolean;
  iconOnly?: boolean;
  disabled?: boolean;
  fluid?: boolean;
}

@Component({
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['./dasar-button.scss'],
  templateUrl: './dasar-button.html',
  selector: 'dasar-button',
  imports: [CommonModule, NgpButton, DasarTooltip, DasarButtonDescription],
})
export class DasarButton {
  private themeProvider = inject(DASAR_THEME_PROVIDER, { optional: true });
  private themeService = inject(DasarThemeService, { optional: true });
  protected groupTick = signal(0);

  @Input() appearance = resolveThemeDefault(
    'button',
    'appearance',
    'solid',
    this.themeProvider,
    this.themeService,
  );
  @Input() variant = resolveThemeDefault(
    'button',
    'variant',
    'primary',
    this.themeProvider,
    this.themeService,
  );
  @Input() radius = resolveThemeDefault(
    'button',
    'radius',
    'md',
    this.themeProvider,
    this.themeService,
  );
  @Input() size = resolveThemeDefault(
    'button',
    'size',
    'md',
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'aria-label' }) ariaLabel?: string;
  @Input({ alias: 'aria-labelledby' }) ariaLabelledBy?: string;
  @Input({ alias: 'aria-describedby' }) ariaDescribedBy?: string;
  @Input({ alias: 'aria-expanded' }) ariaExpanded?: boolean | string;
  @Input({ alias: 'aria-controls' }) ariaControls?: string;
  @Input({ alias: 'aria-haspopup' }) ariaHasPopup?: boolean | string;
  @Input({ alias: 'aria-current' }) ariaCurrent?: boolean | string;
  @Input({ alias: 'aria-pressed' }) ariaPressed?: boolean | string;
  /** Draws the button as a label: a span with the same classes, with nothing to focus or press */
  @Input({ alias: 'static', transform: booleanAttribute }) isStatic = false;
  @Input({ alias: 'button-style' }) buttonStyle = resolveThemeDefault(
    'button',
    'buttonStyle',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'button-class' }) buttonClass = resolveThemeDefault(
    'button',
    'buttonClass',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input() type = resolveThemeDefault(
    'button',
    'type',
    'button',
    this.themeProvider,
    this.themeService,
  );
  @Input({ transform: booleanAttribute }) disabled = resolveThemeDefault(
    'button',
    'disabled',
    false,
    this.themeProvider,
    this.themeService,
  );
  @Input({ transform: booleanAttribute }) fluid = resolveThemeDefault(
    'button',
    'fluid',
    false,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'full-width', transform: booleanAttribute }) fullWidth = resolveThemeDefault(
    'button',
    'fullWidth',
    false,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'icon-only', transform: booleanAttribute }) iconOnly = resolveThemeDefault(
    'button',
    'iconOnly',
    false,
    this.themeProvider,
    this.themeService,
  );
  @Input() tooltip: string | TemplateRef<any> = '';
  @Input({ alias: 'tooltip-placement' }) tooltipPlacement: DasarTooltipPlacementType = 'top';

  get resolvedAriaLabel(): string | null {
    if (this.ariaLabel) return this.ariaLabel;
    if (this.iconOnly && typeof this.tooltip === 'string' && this.tooltip.length > 0) {
      return this.tooltip;
    }
    return null;
  }

  @HostBinding('class')
  get hostClasses(): string {
    this.groupTick();
    const classes = ['dasar-button'];
    if (this.fullWidth) classes.push('full-width');
    if (this.disabled) classes.push('disabled');
    return classes.join(' ');
  }

  applyGroupState(state: {
    size: DasarButtonSizeType | undefined;
    variant: DasarButtonVariantType;
    appearance: DasarButtonAppearanceType;
    disabled: boolean;
  }) {
    // undefined hands the size back to the parent or the default
    this.size = state.size as DasarButtonSizeType;
    this.variant = state.variant;
    this.appearance = state.appearance;
    this.disabled = state.disabled;
    this.groupTick.update((tick) => tick + 1);
  }

  get buttonClasses(): Record<string, boolean> {
    this.groupTick();
    const overrideClass = parseClassesToArray(this.buttonClass);
    const baseClass = {
      [this.appearance]: this.appearance !== 'solid',
      [`radius-${this.radius}`]: !!this.radius,
      [`size-${this.size}`]: true,
      [this.variant]: true,
      'icon-only': this.iconOnly,
      fluid: this.fluid,
      static: this.isStatic,
    };
    if (overrideClass && overrideClass?.length > 0) {
      return {
        ...baseClass,
        ...Object.fromEntries(overrideClass.map((name) => [name, true])),
      };
    }
    return baseClass;
  }

  protected readonly parentStyle = followParentStyle(this, 'button', ['radius', 'size']);
}

export const DasarButtonComponent = [DasarButton] as const;
