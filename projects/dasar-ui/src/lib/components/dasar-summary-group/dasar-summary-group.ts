import { booleanAttribute, Component, forwardRef, HostBinding, Input, ViewEncapsulation } from '@angular/core';
import { DASAR_SUMMARY_SPACING, DasarSummaryCardSpacing } from '../dasar-summary-card/dasar-summary-card';

@Component({
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['./dasar-summary-group.scss'],
  templateUrl: './dasar-summary-group.html',
  selector: 'dasar-summary-group',
  standalone: true,
  providers: [{
    provide: DASAR_SUMMARY_SPACING,
    useFactory: (group: DasarSummaryGroup) => () => group.spacing,
    deps: [forwardRef(() => DasarSummaryGroup)],
  }],
})
export class DasarSummaryGroup {
  @Input() spacing: DasarSummaryCardSpacing = 'relaxed';
  @Input({ alias: 'mobile-scroll', transform: booleanAttribute }) mobileScroll = true;
  @Input({ alias: 'min-card-width' })
  @HostBinding('style.--dasar-summary-group-min-card-width') minCardWidth = '';
  @Input({ alias: 'aria-label' }) ariaLabel = '';

  @HostBinding('attr.role') readonly role = 'group';
  @HostBinding('class.dasar-summary-group') readonly hostClass = true;
  @HostBinding('class.dasar-summary-group-relaxed') get relaxed(): boolean {
    return this.spacing === 'relaxed';
  }
  @HostBinding('class.dasar-summary-group-compact') get compact(): boolean {
    return this.spacing === 'compact';
  }
  @HostBinding('class.dasar-summary-group-descriptive') get descriptive(): boolean {
    return this.spacing === 'descriptive';
  }
  @HostBinding('class.dasar-summary-group-mobile-scroll') get scrollable(): boolean {
    return this.mobileScroll;
  }
  @HostBinding('attr.tabindex') get tabIndex(): number | null {
    return this.mobileScroll ? 0 : null;
  }
  @HostBinding('attr.aria-label') get accessibleLabel(): string | null {
    return this.ariaLabel.trim() || (this.mobileScroll ? 'Summary cards' : null);
  }
}

export const DasarSummaryGroupComponent = [DasarSummaryGroup] as const;
