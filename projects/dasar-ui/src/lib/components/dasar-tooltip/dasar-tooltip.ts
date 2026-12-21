import {
  Directive,
  Component,
  Input,
  TemplateRef,
  inject,
  booleanAttribute,
  numberAttribute,
  ViewEncapsulation,
  ChangeDetectorRef,
  ElementRef,
  effect,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  NgpTooltip,
  NgpTooltipArrow,
  NgpTooltipTrigger,
  injectTooltipTriggerState,
  injectTooltipContext,
} from 'ng-primitives/tooltip';
import { DASAR_THEME_PROVIDER } from '../dasar-theme-provider/dasar-theme-provider';
import { ClassType, StyleType } from '../../models/type.model';
import { parseClassesToArray, resolveThemeDefault } from '../../utils/common';
import { DasarThemeService } from '../../services/theme.service';

export type DasarTooltipPlacementType =
  | 'top' | 'top-start' | 'top-end'
  | 'bottom' | 'bottom-start' | 'bottom-end'
  | 'left' | 'left-start' | 'left-end'
  | 'right' | 'right-start' | 'right-end';
export type DasarTooltipAppearanceType = 'elevated' | 'borderless';

export interface DasarTooltipConfig {
  placement?: DasarTooltipPlacementType;
  disabled?: boolean;
  showDelay?: number;
  hideDelay?: number;
  appearance?: DasarTooltipAppearanceType;
  arrow?: boolean;
  contentClass?: ClassType;
  contentStyle?: StyleType;
}

export interface DasarTooltipContextPayload {
  source?: HTMLElement;
  content: string | TemplateRef<any>;
  appearance: DasarTooltipAppearanceType;
  arrow: boolean;
  contentClass?: ClassType;
  contentStyle?: StyleType;
}

@Component({
  selector: 'dasar-tooltip-content',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  imports: [CommonModule, NgpTooltipArrow],
  hostDirectives: [NgpTooltip],
  styleUrls: ['./dasar-tooltip.scss'],
  template: `
    <div
      class="dasar-tooltip-content appearance-{{ payload()?.appearance || 'elevated' }}"
      [class.no-arrow]="payload()?.arrow === false"
      [ngClass]="classes"
      [ngStyle]="payload()?.contentStyle || null"
    >
      @if (isTemplateRef) {
        <ng-container *ngTemplateOutlet="asTemplateRef"></ng-container>
      } @else {
        {{ payload()?.content }}
      }
      @if (payload()?.arrow !== false) {
        <span ngpTooltipArrow [ngpTooltipArrowPadding]="8" class="dasar-tooltip-arrow" aria-hidden="true"></span>
      }
    </div>
  `,
})
export class DasarTooltipContent {
  protected readonly payload = injectTooltipContext<DasarTooltipContextPayload>();
  private readonly element = inject(ElementRef<HTMLElement>);
  private readonly themeProvider = inject(DASAR_THEME_PROVIDER, { optional: true });
  private readonly portalTokenProperties = new Set<string>();

  constructor() {
    effect(() => {
      this.themeProvider?.activeMode?.();
      const source = this.payload()?.source;
      if (!source || typeof getComputedStyle === 'undefined') return;
      const panel = this.element.nativeElement;
      for (const property of this.portalTokenProperties) panel.style.removeProperty(property);
      this.portalTokenProperties.clear();
      const originalProperties = new Set<string>();
      for (let index = 0; index < panel.style.length; index++) {
        originalProperties.add(panel.style.item(index));
      }
      const ancestors: HTMLElement[] = [];
      for (let element: HTMLElement | null = source; element; element = element.parentElement) {
        ancestors.push(element);
      }
      // Body portals need the same nested tokens as the trigger
      for (const element of ancestors.reverse()) {
        const computed = getComputedStyle(element);
        for (let index = 0; index < computed.length; index++) {
          const property = computed.item(index);
          if (!property.startsWith('--') || originalProperties.has(property)) continue;
          const value = computed.getPropertyValue(property);
          if (value) {
            panel.style.setProperty(property, value);
            this.portalTokenProperties.add(property);
          }
        }
      }
    });
  }

  get isTemplateRef(): boolean {
    return this.payload()?.content instanceof TemplateRef;
  }

  get asTemplateRef(): TemplateRef<any> {
    return this.payload()?.content as TemplateRef<any>;
  }

  get classes(): Record<string, boolean> {
    const overrideClass = parseClassesToArray(this.payload()?.contentClass);
    if (overrideClass && overrideClass.length > 0) {
      return Object.fromEntries(overrideClass.map((name) => [name, true]));
    }
    return {};
  }
}

@Directive({
  selector: '[dasarTooltip]',
  standalone: true,
  host: {
    '(pointerdown)': 'onPointerDown($event)',
  },
  hostDirectives: [
    {
      directive: NgpTooltipTrigger,
      inputs: [
        'ngpTooltipTriggerPlacement: dasarTooltipPlacement',
        'ngpTooltipTriggerDisabled: dasarTooltipDisabled',
        'ngpTooltipTriggerShowDelay: dasarTooltipShowDelay',
        'ngpTooltipTriggerHideDelay: dasarTooltipHideDelay',
      ],
    },
  ],
})
export class DasarTooltip {
  private readonly element = inject(ElementRef<HTMLElement>);
  private themeProvider = inject(DASAR_THEME_PROVIDER, { optional: true });
  private themeService = inject(DasarThemeService, { optional: true });
  private triggerState = injectTooltipTriggerState<DasarTooltipContextPayload>();

  private _content: string | TemplateRef<any> = '';
  private _appearance: DasarTooltipAppearanceType = resolveThemeDefault(
    'tooltip',
    'appearance',
    'elevated',
    this.themeProvider,
    this.themeService,
  );
  private _arrow: boolean = resolveThemeDefault(
    'tooltip',
    'arrow',
    true,
    this.themeProvider,
    this.themeService,
  );
  private _contentClass?: ClassType = resolveThemeDefault(
    'tooltip',
    'contentClass',
    undefined,
    this.themeProvider,
    this.themeService,
  );
  private _contentStyle?: StyleType = resolveThemeDefault(
    'tooltip',
    'contentStyle',
    undefined,
    this.themeProvider,
    this.themeService,
  );

  @Input('dasarTooltip')
  get content(): string | TemplateRef<any> {
    return this._content;
  }
  set content(val: string | TemplateRef<any>) {
    this._content = val;
    this.updatePayload();
  }

  @Input('dasarTooltipPlacement')
  placement: DasarTooltipPlacementType = resolveThemeDefault(
    'tooltip',
    'placement',
    'top',
    this.themeProvider,
    this.themeService,
  );

  @Input({ alias: 'dasarTooltipDisabled', transform: booleanAttribute })
  disabled: boolean = resolveThemeDefault(
    'tooltip',
    'disabled',
    false,
    this.themeProvider,
    this.themeService,
  );

  @Input({ alias: 'dasarTooltipShowDelay', transform: numberAttribute })
  showDelay: number = resolveThemeDefault(
    'tooltip',
    'showDelay',
    0,
    this.themeProvider,
    this.themeService,
  );

  @Input({ alias: 'dasarTooltipHideDelay', transform: numberAttribute })
  hideDelay: number = resolveThemeDefault(
    'tooltip',
    'hideDelay',
    0,
    this.themeProvider,
    this.themeService,
  );

  @Input('dasarTooltipAppearance')
  get appearance(): DasarTooltipAppearanceType {
    return this._appearance;
  }
  set appearance(val: DasarTooltipAppearanceType | undefined) {
    this._appearance = val ?? resolveThemeDefault(
      'tooltip', 'appearance', 'elevated', this.themeProvider, this.themeService,
    );
    this.updatePayload();
  }

  @Input({ alias: 'dasarTooltipArrow', transform: booleanAttribute })
  get arrow(): boolean {
    return this._arrow;
  }
  set arrow(val: boolean) {
    this._arrow = val;
    this.updatePayload();
  }

  @Input('dasarTooltipClass')
  get contentClass(): ClassType {
    return this._contentClass;
  }
  set contentClass(val: ClassType) {
    this._contentClass = val;
    this.updatePayload();
  }

  @Input('dasarTooltipStyle')
  get contentStyle(): StyleType | undefined {
    return this._contentStyle;
  }
  set contentStyle(val: StyleType | undefined) {
    this._contentStyle = val;
    this.updatePayload();
  }

  constructor() {
    this.triggerState().setTooltip(DasarTooltipContent);
    // Host padding keeps the token gap in the overlay's measured bounds
    this.triggerState().setOffset(0);
    // Keep tooltip inside viewport with 8px margin matching computeSmartPlacement
    this.triggerState().flip.set({ padding: 8 });
    this.triggerState().shift.set({ padding: 8 });
    this.updatePayload();
  }

  protected onPointerDown(event: PointerEvent): void {
    // A trigger can opt out of the touch toggle
    if ((event.currentTarget as Element).hasAttribute('data-dasar-tooltip-tap-off')) {
      return;
    }

    const state = this.triggerState();
    if (event.pointerType !== 'touch' || state.disabled()) {
      return;
    }

    // Suppress compatibility mouse events and focus so a tap toggles only once
    event.preventDefault();
    if (state.open()) {
      state.hide();
    } else {
      state.show();
    }
  }

  private updatePayload(): void {
    const payload: DasarTooltipContextPayload = {
      source: this.element.nativeElement,
      content: this._content,
      appearance: this._appearance,
      arrow: this._arrow,
      contentClass: this._contentClass,
      contentStyle: this._contentStyle,
    };
    this.triggerState().setContext(payload);
  }
}
