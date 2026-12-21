import { ViewEncapsulation, booleanAttribute, ContentChild, HostBinding, Component, Directive, inject, InjectionToken, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DASAR_THEME_PROVIDER } from '../dasar-theme-provider/dasar-theme-provider';
import { DasarCardAppearance, DasarCardRadius, DasarCardComponent } from '../dasar-card/dasar-card';
import { DasarIconComponent } from '../dasar-icon/dasar-icon';
import { DasarSkeletonComponent } from '../dasar-skeleton/dasar-skeleton';
import { ClassType, StyleType } from '../../models/type.model';
import { resolveThemeDefault } from '../../utils/common';
import { DasarThemeService } from '../../services/theme.service';

export type DasarSummaryCardSpacing = 'relaxed' | 'compact' | 'descriptive';
export type DasarSummaryCardTone = 'neutral' | 'success' | 'warning' | 'danger';

export interface DasarSummaryCardRow {
  kicker?: string;
  label: string;
  value: string | number | null;
  tone?: DasarSummaryCardTone;
}

export const DASAR_SUMMARY_SPACING = new InjectionToken<() => DasarSummaryCardSpacing>('DASAR_SUMMARY_SPACING');

export interface DasarSummaryCardConfig {
  spacing?: DasarSummaryCardSpacing;
  source?: string;
  rows?: DasarSummaryCardRow[];
  context?: string;
  contextTone?: DasarSummaryCardTone;
  title?: string;
  subtitle?: string;
  value?: string | number | null;
  iconName?: string;
  accent?: string | null;
  loading?: boolean;
  appearance?: DasarCardAppearance | null;
  fluid?: boolean;
  radius?: DasarCardRadius;
  containerClass?: ClassType;
  containerStyle?: StyleType;
}

@Directive({ selector: '[title-slot]', standalone: true })
export class DasarSummaryCardTitleSlot {}
@Directive({ selector: '[subtitle-slot]', standalone: true })
export class DasarSummaryCardSubtitleSlot {}
@Directive({ selector: '[icon-slot]', standalone: true })
export class DasarSummaryCardIconSlot {}
@Directive({ selector: '[value-slot]', standalone: true })
export class DasarSummaryCardValueSlot {}
@Directive({ selector: '[accent-slot]', standalone: true })
export class DasarSummaryCardAccentSlot {}
@Directive({ selector: '[header-right-slot]', standalone: true })
export class DasarSummaryCardHeaderRightSlot {}
@Directive({ selector: '[body-slot]', standalone: true })
export class DasarSummaryCardBodySlot {}
@Directive({ selector: '[footer-left-slot]', standalone: true })
export class DasarSummaryCardFooterLeftSlot {}
@Directive({ selector: '[footer-right-slot]', standalone: true })
export class DasarSummaryCardFooterRightSlot {}

@Component({
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['./dasar-summary-card.scss'],
  templateUrl: './dasar-summary-card.html',
  selector: 'dasar-summary-card',
  standalone: true,
  imports: [CommonModule, DasarCardComponent, DasarIconComponent, DasarSkeletonComponent],
})
export class DasarSummaryCard {
  @ContentChild(DasarSummaryCardTitleSlot, { descendants: false }) providedTitle?: DasarSummaryCardTitleSlot;
  @ContentChild(DasarSummaryCardSubtitleSlot, { descendants: false }) providedSubtitle?: DasarSummaryCardSubtitleSlot;
  @ContentChild(DasarSummaryCardIconSlot, { descendants: false }) providedIcon?: DasarSummaryCardIconSlot;
  @ContentChild(DasarSummaryCardValueSlot, { descendants: false }) providedValue?: DasarSummaryCardValueSlot;
  @ContentChild(DasarSummaryCardAccentSlot, { descendants: false }) providedAccent?: DasarSummaryCardAccentSlot;
  @ContentChild(DasarSummaryCardHeaderRightSlot, { descendants: false }) providedHeaderRight?: DasarSummaryCardHeaderRightSlot;
  @ContentChild(DasarSummaryCardBodySlot, { descendants: false }) providedBody?: DasarSummaryCardBodySlot;
  @ContentChild(DasarSummaryCardFooterLeftSlot, { descendants: false }) providedFooterLeft?: DasarSummaryCardFooterLeftSlot;
  @ContentChild(DasarSummaryCardFooterRightSlot, { descendants: false }) providedFooterRight?: DasarSummaryCardFooterRightSlot;

  private themeProvider = inject(DASAR_THEME_PROVIDER, { optional: true });
  private themeService = inject(DasarThemeService, { optional: true });
  private groupSpacing = inject(DASAR_SUMMARY_SPACING, { optional: true });
  private spacingValue: DasarSummaryCardSpacing | undefined;

  @Input()
  set spacing(value: DasarSummaryCardSpacing) {
    this.spacingValue = value;
  }
  get spacing(): DasarSummaryCardSpacing {
    return this.spacingValue ?? this.groupSpacing?.()
      ?? resolveThemeDefault('summaryCard', 'spacing', 'relaxed', this.themeProvider, this.themeService);
  }
  @Input() source: string = resolveThemeDefault(
    'summaryCard', 'source', '', this.themeProvider, this.themeService,
  );
  @Input() rows: DasarSummaryCardRow[] = resolveThemeDefault(
    'summaryCard', 'rows', [], this.themeProvider, this.themeService,
  );
  @Input() context: string = resolveThemeDefault(
    'summaryCard', 'context', '', this.themeProvider, this.themeService,
  );
  @Input({ alias: 'context-tone' }) contextTone: DasarSummaryCardTone = resolveThemeDefault(
    'summaryCard', 'contextTone', 'neutral', this.themeProvider, this.themeService,
  );

  @Input() title: string = resolveThemeDefault(
    'summaryCard',
    'title',
    '',
    this.themeProvider,
    this.themeService,
  );
  @Input() subtitle: string = resolveThemeDefault(
    'summaryCard',
    'subtitle',
    '',
    this.themeProvider,
    this.themeService,
  );
  @Input() value: string | number | null | undefined = resolveThemeDefault(
    'summaryCard',
    'value',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'icon-name' }) iconName: string = resolveThemeDefault(
    'summaryCard',
    'iconName',
    '',
    this.themeProvider,
    this.themeService,
  );
  @Input() accent: string | null = resolveThemeDefault(
    'summaryCard',
    'accent',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ transform: booleanAttribute }) loading: boolean = resolveThemeDefault(
    'summaryCard',
    'loading',
    false,
    this.themeProvider,
    this.themeService,
  );
  private appearanceValue: DasarCardAppearance | null | undefined;
  @Input()
  set appearance(value: DasarCardAppearance | null) {
    this.appearanceValue = value;
  }
  get appearance(): DasarCardAppearance | null {
    return this.appearanceValue === undefined
      ? resolveThemeDefault('summaryCard', 'appearance', 'outline', this.themeProvider, this.themeService)
      : this.appearanceValue;
  }
  @Input({ transform: booleanAttribute }) fluid: boolean = resolveThemeDefault(
    'summaryCard',
    'fluid',
    false,
    this.themeProvider,
    this.themeService,
  );
  private radiusValue: DasarCardRadius | undefined;
  @Input()
  set radius(value: DasarCardRadius) {
    this.radiusValue = value;
  }
  get radius(): DasarCardRadius {
    return this.radiusValue === undefined
      ? resolveThemeDefault('summaryCard', 'radius', 'md', this.themeProvider, this.themeService)
      : this.radiusValue;
  }
  @Input({ alias: 'container-class' }) containerClass: ClassType = resolveThemeDefault(
    'summaryCard',
    'containerClass',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'container-style' }) containerStyle: StyleType = resolveThemeDefault(
    'summaryCard',
    'containerStyle',
    null,
    this.themeProvider,
    this.themeService,
  );

  @HostBinding('class.dasar-summary-card-host') readonly hostClass = true;
  @HostBinding('class.dasar-summary-card-relaxed') get relaxed(): boolean {
    return this.spacing === 'relaxed';
  }
  @HostBinding('class.dasar-summary-card-compact') get compact(): boolean {
    return this.spacing === 'compact';
  }
  @HostBinding('class.dasar-summary-card-descriptive') get descriptive(): boolean {
    return this.spacing === 'descriptive';
  }

  @HostBinding('attr.aria-busy')
  get ariaBusy() {
    return this.loading ? 'true' : null;
  }

  get hasTitleSlot(): boolean {
    return !!this.providedTitle;
  }

  get hasSubtitleSlot(): boolean {
    return !!this.providedSubtitle;
  }

  get hasIconSlot(): boolean {
    return !!this.providedIcon;
  }

  get hasValueSlot(): boolean {
    return !!this.providedValue;
  }

  get hasAccentSlot(): boolean {
    return !!this.providedAccent;
  }

  get hasHeaderRightSlot(): boolean {
    return !!this.providedHeaderRight;
  }

  get hasBodySlot(): boolean {
    return !!this.providedBody;
  }

  get hasFooterLeftSlot(): boolean {
    return !!this.providedFooterLeft;
  }

  get hasFooterRightSlot(): boolean {
    return !!this.providedFooterRight;
  }

  get valueScale(): string {
    return this.scaleValue(this.displayValue);
  }

  scaleValue(value: string | number | null): string {
    const length = String(value ?? '-').length;
    return length >= 10 ? 'value-scale-sm'
      : length >= 7 ? 'value-scale-md' : 'value-scale-normal';
  }

  get displayValue(): string {
    return this.value === null || this.value === undefined || this.value === ''
      ? '-'
      : String(this.value);
  }

  get ariaLabel(): string | null {
    return [this.title, this.subtitle].filter(Boolean).join(' ') || null;
  }

  get minHeight(): string {
    return this.compact ? 'var(--dasar-summary-card-compact-min-height, 58px)'
      : 'var(--dasar-summary-card-min-height, 84px)';
  }
}

export const DasarSummaryCardComponent = [
  DasarSummaryCard,
  DasarSummaryCardTitleSlot,
  DasarSummaryCardSubtitleSlot,
  DasarSummaryCardIconSlot,
  DasarSummaryCardValueSlot,
  DasarSummaryCardAccentSlot,
  DasarSummaryCardHeaderRightSlot,
  DasarSummaryCardBodySlot,
  DasarSummaryCardFooterLeftSlot,
  DasarSummaryCardFooterRightSlot,
] as const;
