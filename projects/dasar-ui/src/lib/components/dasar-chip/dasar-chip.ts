import { followParentStyle } from '../../utils/parent-style';
import {
  Component,
  Input,
  Output,
  EventEmitter,
  booleanAttribute,
  Directive,
  TemplateRef,
  ContentChild,
  ViewEncapsulation,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  inject,
  HostBinding,
  HostListener,
} from '@angular/core';
import {
  DasarButtonAppearanceType,
  DasarButtonVariantType,
  DasarButtonRadiusType,
  DasarButtonComponent,
  DasarButtonSizeType,
} from '../dasar-button/dasar-button';
import { DASAR_THEME_PROVIDER } from '../dasar-theme-provider/dasar-theme-provider';
import { DasarThemeService } from '../../services/theme.service';
import { ClassType, StyleType } from '../../models/type.model';
import { DasarIconComponent } from '../dasar-icon/dasar-icon';
import { resolveThemeDefault } from '../../utils/common';
import { CommonModule } from '@angular/common';

export type DasarChipAppearanceType = DasarButtonAppearanceType;
export type DasarChipVariantType = DasarButtonVariantType;

export interface DasarChipConfig {
  closeIconName?: string;
  appearance?: DasarChipAppearanceType;
  variant?: DasarChipVariantType;
  iconName?: string;
  radius?: DasarButtonRadiusType;
  size?: DasarButtonSizeType;
  label?: string;
  removable?: boolean;
  disabled?: boolean;
  fluid?: boolean;
  containerStyle?: StyleType;
  contentStyle?: StyleType;
  labelStyle?: StyleType;
  iconStyle?: StyleType;
  closeStyle?: StyleType;
  containerClass?: ClassType;
  contentClass?: ClassType;
  labelClass?: ClassType;
  iconClass?: ClassType;
  closeClass?: ClassType;
  contentFluid?: boolean;
}

@Directive({ selector: '[chip-label-slot]', standalone: true })
export class DasarChipLabelSlot {}
@Directive({ selector: '[chip-close-slot]', standalone: true })
export class DasarChipCloseSlot {}

@Component({
  imports: [CommonModule, DasarIconComponent, DasarButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './dasar-chip.html',
  styleUrls: ['./dasar-chip.scss'],
  selector: 'dasar-chip',
  standalone: true,
})
export class DasarChip {
  private themeProvider = inject(DASAR_THEME_PROVIDER, { optional: true });
  private themeService = inject(DasarThemeService, { optional: true });
  private cdr = inject(ChangeDetectorRef);

  @Input({ alias: 'close-icon-name' }) closeIconName = resolveThemeDefault(
    'chip',
    'closeIconName',
    'x',
    this.themeProvider,
    this.themeService,
  );
  @Input() appearance = resolveThemeDefault(
    'chip',
    'appearance',
    'solid',
    this.themeProvider,
    this.themeService,
  );
  @Input() variant = resolveThemeDefault(
    'chip',
    'variant',
    'primary',
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'icon-name' }) iconName = resolveThemeDefault(
    'chip',
    'iconName',
    undefined,
    this.themeProvider,
    this.themeService,
  );
  @Input() radius = resolveThemeDefault(
    'chip',
    'radius',
    'sm',
    this.themeProvider,
    this.themeService,
  );
  @Input() size = resolveThemeDefault('chip', 'size', 'sm', this.themeProvider, this.themeService);
  @Input() label = resolveThemeDefault(
    'chip',
    'label',
    undefined,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'container-style' }) containerStyle = resolveThemeDefault(
    'chip',
    'containerStyle',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'content-style' }) contentStyle = resolveThemeDefault(
    'chip',
    'contentStyle',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'label-style' }) labelStyle = resolveThemeDefault(
    'chip',
    'labelStyle',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'container-class' }) containerClass = resolveThemeDefault(
    'chip',
    'containerClass',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'content-class' }) contentClass = resolveThemeDefault(
    'chip',
    'contentClass',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'label-class' }) labelClass = resolveThemeDefault(
    'chip',
    'labelClass',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'icon-style' }) iconStyle = resolveThemeDefault(
    'chip',
    'iconStyle',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'icon-class' }) iconClass = resolveThemeDefault(
    'chip',
    'iconClass',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'close-style' }) closeStyle = resolveThemeDefault(
    'chip',
    'closeStyle',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'close-class' }) closeClass = resolveThemeDefault(
    'chip',
    'closeClass',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'content-fluid', transform: booleanAttribute }) contentFluid =
    resolveThemeDefault('chip', 'contentFluid', false, this.themeProvider, this.themeService);
  @Input({ alias: 'aria-label' }) ariaLabel?: string;
  @Input({ alias: 'aria-labelledby' }) ariaLabelledBy?: string;
  @Input({ alias: 'aria-describedby' }) ariaDescribedBy?: string;
  @Input({ alias: 'aria-expanded' }) ariaExpanded?: boolean | string;
  @Input({ alias: 'aria-controls' }) ariaControls?: string;
  @Input({ alias: 'aria-haspopup' }) ariaHasPopup?: boolean | string;
  @Input({ alias: 'aria-current' }) ariaCurrent?: boolean | string;
  @Input({ transform: booleanAttribute }) removable = resolveThemeDefault(
    'chip',
    'removable',
    false,
    this.themeProvider,
    this.themeService,
  );
  @Input({ transform: booleanAttribute }) disabled = resolveThemeDefault(
    'chip',
    'disabled',
    false,
    this.themeProvider,
    this.themeService,
  );
  @Input({ transform: booleanAttribute }) fluid = resolveThemeDefault(
    'chip',
    'fluid',
    false,
    this.themeProvider,
    this.themeService,
  );

  /** The chip is only a label: no button, no focus and no onClick. A remove button stays */
  @Input({ alias: 'static', transform: booleanAttribute }) isStatic = false;

  @ContentChild(DasarChipLabelSlot) labelSlot?: DasarChipLabelSlot;
  @ContentChild(DasarChipCloseSlot) closeSlot?: DasarChipCloseSlot;

  @Output() onClick = new EventEmitter<Event>();
  @Output() onRemove = new EventEmitter<Event>();

  @HostBinding('class.dasar-chip') readonly baseClass = true;
  @HostListener('click', ['$event'])
  onHostClick(event: MouseEvent) {
    // A static chip lets a click reach the element around it, such as a link
    if (this.isStatic) return;
    event.stopPropagation();
    event.preventDefault();
  }

  /**
   * A7: a clipped label is reachable in full through a title, and only with the
   * design on. A label that comes from a slot or from the default projection is
   * app content and gets no generated title
   */
  get labelTitle(): string | null {
    return this.themeService?.newDesign() ? (this.label ?? null) : null;
  }

  /**
   * A chip with no click handler and no remove control has nothing to act on, so it renders as a
   * label with no hover. It turns interactive as soon as it is removable or something listens to onClick
   */
  get isPassive(): boolean {
    return !this.removable && !this.onClick.observed;
  }

  click(event: Event) {
    if (this.disabled || this.isStatic) return;
    this.onClick.emit(event);
  }

  remove(event: Event) {
    event.stopPropagation();
    if (this.disabled) return;
    this.onRemove.emit(event);
  }

  protected readonly parentStyle = followParentStyle(this, 'chip', ['radius', 'size']);
}

export const DasarChipComponent = [DasarChip, DasarChipLabelSlot, DasarChipCloseSlot] as const;
