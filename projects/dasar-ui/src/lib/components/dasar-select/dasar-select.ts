import { followParentStyle } from '../../utils/parent-style';
import {
  DestroyRef,
  booleanAttribute,
  Component,
  HostBinding,
  Input,
  Output,
  EventEmitter,
  forwardRef,
  ViewEncapsulation,
  TemplateRef,
  ChangeDetectorRef,
  inject,
  HostListener,
  ElementRef,
  ViewChild,
  AfterViewInit,
  Directive,
  ContentChild,
  computed,
} from '@angular/core';
import {
  applyFixedPanelPosition,
  computeSmartPlacement,
  DasarPanelPlacement,
  listenViewportChanges,
  watchPanel,
} from '../../utils/panel-placement';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { DASAR_THEME_PROVIDER } from '../dasar-theme-provider/dasar-theme-provider';
import { DasarCheckbox } from '../dasar-checkbox/dasar-checkbox';
import { DasarChipComponent, DasarChipVariantType } from '../dasar-chip/dasar-chip';
import { ClassType, StyleType, ScaleAttributeType } from '../../models/type.model';
import { DasarButtonComponent } from '../dasar-button/dasar-button';
import { DasarThemeService } from '../../services/theme.service';
import { DasarIconComponent } from '../dasar-icon/dasar-icon';
import { resolveThemeDefault } from '../../utils/common';
import { fieldIconSize } from '../../utils/icon-size';
import { CommonModule } from '@angular/common';
import {
  provideSelectState,
  ngpSelect,
  NgpSelectOption,
  injectSelectState,
} from 'ng-primitives/select';

export type DasarSelectSizeType = Extract<ScaleAttributeType, 'sm' | 'md' | 'lg'>;
export type DasarSelectPlacementType = DasarPanelPlacement;
export type DasarSelectChipSizeType = Extract<ScaleAttributeType, 'xs' | 'sm' | 'md' | 'lg' | 'xl'>;
export type DasarSelectMultipleDisplayType = 'text' | 'chip' | null;
export type DasarSelectAppearanceType = 'outline' | 'filled' | 'elevated' | 'borderless';
export type DasarSelectRadiusType = ScaleAttributeType;

export interface DasarSelectConfig {
  multipleType?: DasarSelectMultipleDisplayType;
  arrowIconName?: string;
  debounceTime?: number;
  appearance?: DasarSelectAppearanceType;
  radius?: DasarSelectRadiusType;
  options?: DasarSelectOption[];
  chipSize?: DasarSelectChipSizeType;
  size?: DasarSelectSizeType;
  hint?: string;
  placeholder?: string;
  labelRight?: string;
  label?: string;
  dropdownPanelClass?: ClassType;
  containerClass?: ClassType;
  optionClass?: ClassType;
  placement?: DasarPanelPlacement;
  dropdownPanelStyle?: StyleType;
  containerStyle?: StyleType;
  hintClass?: ClassType;
  hintStyle?: StyleType;
  fullWidth?: boolean;
  fluid?: boolean;
  chipWrap?: boolean;
  clearable?: boolean;
  searchable?: boolean;
  disabled?: boolean;
  loading?: boolean;
  error?: boolean;
  hideOverflow?: boolean;
}

@Directive({ selector: '[prefix-slot]', standalone: true })
export class DasarSelectPrefixSlot {}
@Directive({ selector: '[suffix-slot]', standalone: true })
export class DasarSelectSuffixSlot {}
@Directive({ selector: '[label-slot]', standalone: true })
export class DasarSelectLabelSlot {}
@Directive({ selector: '[extra-label-slot]', standalone: true })
export class DasarSelectExtraLabelSlot {}
@Directive({ selector: '[option-loading-slot]', standalone: true })
export class DasarSelectOptionLoadingSlot {}
@Directive({ selector: '[option-empty-slot]', standalone: true })
export class DasarSelectOptionEmptySlot {}
@Directive({ selector: '[chip-template]', standalone: true })
export class DasarSelectChipTemplate {
  constructor(public templateRef: TemplateRef<any>) {}
}
@Directive({ selector: '[option-template]', standalone: true })
export class DasarSelectOptionTemplate {
  constructor(public templateRef: TemplateRef<any>) {}
}

let nextDasarSelectId = 0;

export interface DasarSelectOption {
  chipVariant?: DasarChipVariantType;
  chipClass?: ClassType;
  chipStyle?: StyleType;
  disabled?: boolean;
  iconName?: string;
  label: string;
  value: any;
  [key: string]: any;
}

@Component({
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DasarSelect),
      multi: true,
    },
    provideSelectState(),
  ],
  imports: [
    CommonModule,
    FormsModule,
    DasarIconComponent,
    DasarButtonComponent,
    DasarChipComponent,
    DasarCheckbox,
    NgpSelectOption,
  ],
  encapsulation: ViewEncapsulation.None,
  templateUrl: './dasar-select.html',
  styleUrls: ['./dasar-select.scss'],
  selector: 'dasar-select',
  standalone: true,
})
export class DasarSelect implements ControlValueAccessor, AfterViewInit {
  @ViewChild('searchInput') searchInput?: ElementRef<HTMLInputElement>;
  @ViewChild('triggerEl') triggerEl?: ElementRef<HTMLElement>;
  @ViewChild('valueDisplayEl') valueDisplayEl?: ElementRef<HTMLElement>;
  canScrollLeft = false;
  canScrollRight = false;
  private hasChipOverflow = false;
  private chipRowObserver: ResizeObserver | null = null;
  private chipRowMutationObserver: MutationObserver | null = null;
  private readonly chipRowCleanup = inject(DestroyRef).onDestroy(() => {
    this.chipRowObserver?.disconnect();
    this.chipRowMutationObserver?.disconnect();
  });
  panelEl?: ElementRef<HTMLElement>;
  private stopWatchingPanel: (() => void) | null = null;
  private readonly watchPanelCleanup = inject(DestroyRef).onDestroy(() =>
    this.stopWatchingPanel?.(),
  );
  @ViewChild('panelEl')
  set panelElRef(ref: ElementRef<HTMLElement> | undefined) {
    this.stopWatchingPanel?.();
    this.stopWatchingPanel = null;
    this.panelEl = ref;
    if (ref)
      this.stopWatchingPanel = watchPanel(ref.nativeElement, () => this.recalculatePlacement());
  }

  @ContentChild(DasarSelectOptionLoadingSlot) optionLoadingSlot?: DasarSelectOptionLoadingSlot;
  @ContentChild(DasarSelectOptionEmptySlot) optionEmptySlot?: DasarSelectOptionEmptySlot;
  @ContentChild(DasarSelectOptionTemplate) optionTemplate?: DasarSelectOptionTemplate;
  @ContentChild(DasarSelectExtraLabelSlot) extraLabelSlot?: DasarSelectExtraLabelSlot;
  @ContentChild(DasarSelectChipTemplate) chipTemplate?: DasarSelectChipTemplate;
  @ContentChild(DasarSelectPrefixSlot) prefixSlot?: DasarSelectPrefixSlot;
  @ContentChild(DasarSelectSuffixSlot) suffixSlot?: DasarSelectSuffixSlot;
  @ContentChild(DasarSelectLabelSlot) labelSlot?: DasarSelectLabelSlot;

  private themeProvider = inject(DASAR_THEME_PROVIDER, { optional: true });
  private themeService = inject(DasarThemeService, { optional: true });
  private cdr = inject(ChangeDetectorRef);
  private elementRef = inject(ElementRef);
  private debounceTimer: any = null;
  searchQuery = '';
  isOpen = false;

  private ngpState = ngpSelect({
    value: computed(() => this._value),
    multiple: computed(() => this.isMultiple),
    disabled: computed(() => !!this.disabled),
  });

  @Input({ alias: 'multiple-type' }) multipleType: DasarSelectMultipleDisplayType =
    resolveThemeDefault('select', 'multipleType', null, this.themeProvider, this.themeService);
  @Input({ alias: 'chip-size' }) chipSize: DasarSelectChipSizeType = resolveThemeDefault(
    'select',
    'chipSize',
    'xs',
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'arrow-icon-name' }) arrowIconName = resolveThemeDefault(
    'select',
    'arrowIconName',
    'chevron-down',
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'debounce-time' }) debounceTime = resolveThemeDefault(
    'select',
    'debounceTime',
    300,
    this.themeProvider,
    this.themeService,
  );
  @Input() appearance = resolveThemeDefault(
    'select',
    'appearance',
    'outline',
    this.themeProvider,
    this.themeService,
  );
  @Input() radius = resolveThemeDefault(
    'select',
    'radius',
    'md',
    this.themeProvider,
    this.themeService,
  );
  private _placement: DasarSelectPlacementType = resolveThemeDefault(
    'select',
    'placement',
    'bottom-start' as DasarSelectPlacementType,
    this.themeProvider,
    this.themeService,
  );
  @Input()
  set placement(value: DasarSelectPlacementType) {
    this._placement = value;
    this.currentPlacement = value;
  }
  get placement(): DasarSelectPlacementType {
    return this._placement;
  }
  currentPlacement: DasarSelectPlacementType = this._placement;
  get iconSize(): number {
    return fieldIconSize(this.size);
  }
  @Input() options = resolveThemeDefault(
    'select',
    'options',
    [],
    this.themeProvider,
    this.themeService,
  );
  @Input() size = resolveThemeDefault(
    'select',
    'size',
    'md',
    this.themeProvider,
    this.themeService,
  );
  @Input() hint = resolveThemeDefault(
    'select',
    'hint',
    undefined,
    this.themeProvider,
    this.themeService,
  );
  @Input() placeholder = resolveThemeDefault(
    'select',
    'placeholder',
    'Select item',
    this.themeProvider,
    this.themeService,
  );
  @Input() label = resolveThemeDefault(
    'select',
    'label',
    undefined,
    this.themeProvider,
    this.themeService,
  );
  @Input() labelRight = resolveThemeDefault(
    'select',
    'labelRight',
    undefined,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'dropdown-panel-class' }) dropdownPanelClass = resolveThemeDefault(
    'select',
    'dropdownPanelClass',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'container-class' }) containerClass = resolveThemeDefault(
    'select',
    'containerClass',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'option-class' }) optionClass = resolveThemeDefault(
    'select',
    'optionClass',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'dropdown-panel-style' }) dropdownPanelStyle = resolveThemeDefault(
    'select',
    'dropdownPanelStyle',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'container-style' }) containerStyle = resolveThemeDefault(
    'select',
    'containerStyle',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'hint-class' }) hintClass = resolveThemeDefault(
    'select',
    'hintClass',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'hint-style' }) hintStyle = resolveThemeDefault(
    'select',
    'hintStyle',
    null,
    this.themeProvider,
    this.themeService,
  );

  readonly hintId = `dasar-select-hint-${++nextDasarSelectId}`;
  @Input({ alias: 'full-width', transform: booleanAttribute }) fullWidth = resolveThemeDefault(
    'select',
    'fullWidth',
    false,
    this.themeProvider,
    this.themeService,
  );
  @Input({ transform: booleanAttribute }) fluid = resolveThemeDefault(
    'select',
    'fluid',
    false,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'chip-wrap', transform: booleanAttribute }) chipWrap = resolveThemeDefault(
    'select',
    'chipWrap',
    false,
    this.themeProvider,
    this.themeService,
  );
  @Input({ transform: booleanAttribute }) clearable = resolveThemeDefault(
    'select',
    'clearable',
    false,
    this.themeProvider,
    this.themeService,
  );
  @Input({ transform: booleanAttribute }) searchable = resolveThemeDefault(
    'select',
    'searchable',
    false,
    this.themeProvider,
    this.themeService,
  );
  @Input({ transform: booleanAttribute }) disabled = resolveThemeDefault(
    'select',
    'disabled',
    false,
    this.themeProvider,
    this.themeService,
  );
  @Input({ transform: booleanAttribute }) loading = resolveThemeDefault(
    'select',
    'loading',
    false,
    this.themeProvider,
    this.themeService,
  );
  @Input({ transform: booleanAttribute }) error = resolveThemeDefault(
    'select',
    'error',
    false,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'hide-overflow', transform: booleanAttribute }) hideOverflow =
    resolveThemeDefault('card', 'hideOverflow', false, this.themeProvider, this.themeService);

  /** Names the arrow button, which takes keyboard focus, and the search field */
  @Input({ alias: 'aria-label' }) ariaLabel?: string;

  @Output() valueChange = new EventEmitter<any>();
  @Output() onBlurEvent = new EventEmitter<FocusEvent>();
  @Output() onSearchChange = new EventEmitter<string>();
  @Output() onFocus = new EventEmitter<FocusEvent>();
  @Output() onPanelOpened = new EventEmitter<void>();
  @Output() onPanelClosed = new EventEmitter<void>();
  @Output() onCleared = new EventEmitter<void>();

  @HostBinding('class.dasar-select') readonly baseClass = true;
  @HostBinding('class.full-width') get hasFullWidth(): boolean {
    return this.fullWidth;
  }
  @HostBinding('class.disabled') get isDisabled(): boolean {
    return this.disabled;
  }

  _value: any = '';
  @Input()
  get value(): any {
    return this._value;
  }
  set value(val: any) {
    if (this._value !== val) {
      this._value = val;
      this.cdr.markForCheck();
    }
  }

  onChange: any = () => {};
  onTouched: any = () => {};

  writeValue(val: any): void {
    this._value = val ?? (this.multipleType ? [] : '');
    this.cdr.markForCheck();
  }
  registerOnChange(fn: any): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.cdr.markForCheck();
  }

  get hasValue(): boolean {
    const val = this.value;
    if (this.multipleType) {
      return Array.isArray(val) && val.length > 0;
    }
    return val !== null && val !== undefined && val !== '';
  }
  /** With the new design the option mark is drawn by dasar-checkbox */
  get newDesign(): boolean {
    return this.themeService?.newDesign() ?? false;
  }
  get isMultiple(): boolean {
    return this.multipleType != null;
  }
  get wrapsChips(): boolean {
    return this.chipWrap && this.isMultiple && this.multipleType === 'chip';
  }
  get showArrows(): boolean {
    return this.isMultiple && this.multipleType === 'chip' && !this.chipWrap && this.hasChipOverflow;
  }
  get selectedOption(): DasarSelectOption | undefined {
    return this.options.find((opt) => opt.value === this._value);
  }
  get selectedOptions(): DasarSelectOption[] {
    if (!Array.isArray(this._value)) return [];
    return this.options.filter((opt) => this._value.includes(opt.value));
  }
  get filteredOptions(): DasarSelectOption[] {
    if (!this.searchable || !this.searchQuery.trim()) {
      return this.options;
    }
    const query = this.searchQuery.toLowerCase();
    return this.options.filter((opt) => opt.label.toLowerCase().includes(query));
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      if (this.isOpen) {
        this.closePanel();
      }
    }
  }
  @HostListener('document:dasar-select:opened', ['$event'])
  onGlobalSelectOpened(event: any): void {
    if (event.detail !== this && this.isOpen) {
      this.closePanel();
    }
  }

  removeOption(option: DasarSelectOption, event: Event): void {
    event.stopPropagation();
    if (this.disabled) return;

    if (this.multipleType && Array.isArray(this._value)) {
      this._value = this._value.filter((val) => val !== option.value);
      this.onChange(this._value);
      this.valueChange.emit(this._value);
      this.cdr.detectChanges();
    }
  }
  clearSelection(event: Event): void {
    event.stopPropagation();
    const emptyVal = this.multipleType ? [] : '';
    this.value = emptyVal;
    this.onChange(emptyVal);
    this.valueChange.emit(emptyVal);
    this.onCleared.emit();
    if (this.isOpen) {
      this.closePanel();
    }
  }
  toggleDropdown(): void {
    if (this.disabled) return;
    if (this.isOpen) {
      this.closePanel();
    } else {
      this.openPanel();
    }
  }
  openPanel(): void {
    if (this.disabled || this.isOpen) return;
    this.currentPlacement = this.placement;
    this.isOpen = true;
    this.onPanelOpened.emit();
    const openEvent = new CustomEvent('dasar-select:opened', { detail: this });
    document.dispatchEvent(openEvent);
    if (this.searchable) {
      setTimeout(() => {
        this.searchInput?.nativeElement.focus();
      });
    }
  }

  private viewportListener = listenViewportChanges(() => {
    if (this.isOpen) this.recalculatePlacement();
  }, inject(DestroyRef));

  private recalculatePlacement(): void {
    if (!this.triggerEl?.nativeElement || !this.panelEl?.nativeElement) return;
    this.sizePanel();
    const next = computeSmartPlacement(
      this.triggerEl.nativeElement,
      this.panelEl.nativeElement,
      this.placement,
    );
    if (next !== this.currentPlacement) {
      this.currentPlacement = next;
      this.cdr.markForCheck();
    }
    applyFixedPanelPosition(this.triggerEl.nativeElement, this.panelEl.nativeElement, next, {
      offset: 4,
      matchWidth: false,
    });
  }

  // The panel is measured at its final width so placement sees the real size
  private sizePanel(): void {
    if (!this.panelEl?.nativeElement || !this.triggerEl?.nativeElement) return;
    const panel = this.panelEl.nativeElement as HTMLElement;
    const trigger = this.triggerEl.nativeElement as HTMLElement;
    panel.style.minWidth = trigger.getBoundingClientRect().width + 'px';
    panel.style.width = 'max-content';
    panel.style.maxWidth = 'var(--dasar-select-dropdown-max-width, 28rem)';
  }

  closePanel(): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.searchQuery = '';
    this.onPanelClosed.emit();
    this.onTouched();
  }
  isOptionSelected(option: DasarSelectOption): boolean {
    if (this.multipleType) {
      return Array.isArray(this._value) && this._value.includes(option.value);
    }
    return this._value === option.value;
  }
  selectOption(option: DasarSelectOption, event: Event): void {
    event.stopPropagation();
    if (option.disabled) return;

    if (this.multipleType) {
      let currentVal = Array.isArray(this._value) ? [...this._value] : [];
      const index = currentVal.indexOf(option.value);
      if (index > -1) {
        currentVal.splice(index, 1);
      } else {
        currentVal.push(option.value);
      }
      this._value = currentVal;
      this.onChange(this._value);
      this.valueChange.emit(this._value);

      if (this.searchable) {
        this.searchQuery = '';
        this.searchInput?.nativeElement.focus();
      }
    } else {
      this._value = option.value;
      this.onChange(this._value);
      this.valueChange.emit(this._value);
      this.closePanel();
    }
  }
  getMultipleDisplayText(): string {
    const selected = this.selectedOptions;
    if (selected.length === 0) return '';
    return selected.map((s) => s.label).join(', ');
  }
  onSearchInput(query: string): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }
    this.debounceTimer = setTimeout(() => {
      this.onSearchChange.emit(query);
    }, this.debounceTime);
  }
  onInputFocus(event?: FocusEvent): void {
    if (event) this.onFocus.emit(event);
  }
  onInputBlur(event?: FocusEvent): void {
    if (event) this.onBlurEvent.emit(event);
  }

  ngAfterViewInit(): void {
    const row = this.valueDisplayEl?.nativeElement;
    if (row && typeof ResizeObserver !== 'undefined') {
      this.chipRowObserver = new ResizeObserver(() => this.updateArrows());
      this.chipRowObserver.observe(row);
    }
    if (row && typeof MutationObserver !== 'undefined') {
      this.chipRowMutationObserver = new MutationObserver(() => this.updateArrows());
      this.chipRowMutationObserver.observe(row, { childList: true, subtree: true });
    }
    queueMicrotask(() => this.updateArrows());
  }

  updateArrows(): void {
    const row = this.valueDisplayEl?.nativeElement;
    const overflow = row ? row.scrollWidth > row.clientWidth : false;
    const left = row ? row.scrollLeft > 0 : false;
    const right = row ? row.scrollLeft + row.clientWidth < row.scrollWidth - 1 : false;

    if (
      overflow === this.hasChipOverflow &&
      left === this.canScrollLeft &&
      right === this.canScrollRight
    ) {
      return;
    }

    this.hasChipOverflow = overflow;
    this.canScrollLeft = left;
    this.canScrollRight = right;
    this.cdr.markForCheck();
  }

  scrollChips(direction: -1 | 1, event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    const row = this.valueDisplayEl?.nativeElement;
    if (!row) return;
    const left = row.scrollLeft + direction * Math.round(row.clientWidth * 0.75);
    const behavior = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';
    row.scrollTo({ left, behavior });
  }

  protected readonly parentStyle = followParentStyle(this, 'select', ['radius', 'size']);
}
export const DasarSelectComponent = [
  DasarSelect,
  DasarSelectLabelSlot,
  DasarSelectSuffixSlot,
  DasarSelectChipTemplate,
  DasarSelectOptionTemplate,
  DasarSelectExtraLabelSlot,
  DasarSelectOptionEmptySlot,
  DasarSelectOptionLoadingSlot,
  DasarSelectPrefixSlot,
] as const;
