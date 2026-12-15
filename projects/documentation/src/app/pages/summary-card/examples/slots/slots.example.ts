import { Component } from '@angular/core';
import { DasarChipComponent, DasarChipVariantType, DasarSummaryCardComponent } from 'dasar-ui';

interface SummaryMetric {
  label: string;
  badgeText: string;
  badgeVariant: DasarChipVariantType;
  value: string;
  percent: number | null;
  footerLeft: string;
  footerRight: string;
}

@Component({
  templateUrl: './slots.example.html',
  selector: 'app-summary-card-slots-example',
  imports: [DasarSummaryCardComponent, DasarChipComponent],
  standalone: true,
  styles: `
    :host { display: block; min-width: 0; }
    :host ::ng-deep .summary-kpi > dasar-card,
    :host ::ng-deep .summary-kpi .dasar-card-container,
    :host ::ng-deep .summary-kpi .dasar-card-body {
      height: 100%;
      box-sizing: border-box;
    }
    :host ::ng-deep .summary-kpi .dasar-summary-card-value {
      justify-self: stretch;
      align-self: stretch;
    }
  `,
})
export class SummaryCardSlotsExample {
  protected readonly cardStyle = {
    '--dasar-summary-card-accent-column': '0',
    '--dasar-summary-card-gap': 'var(--dasar-space-3)',
    'height': '100%',
    'row-gap': 'var(--dasar-space-3)',
  };

  protected readonly cards: SummaryMetric[] = [
    { label: 'Target budget', badgeText: 'Annual', badgeVariant: 'secondary', value: '$8.4m', percent: null, footerLeft: '2026 plan', footerRight: '12 months' },
    { label: 'Realised YTD', badgeText: 'In progress', badgeVariant: 'warning', value: '$5.9m', percent: 70, footerLeft: 'Target $8.4m', footerRight: 'Remaining $2.5m' },
    { label: 'Auction realisation', badgeText: 'Auction', badgeVariant: 'primary', value: '$3.6m', percent: null, footerLeft: '24 auctions', footerRight: '61% of total' },
    { label: 'Retail realisation', badgeText: 'On track', badgeVariant: 'success', value: '$2.3m', percent: null, footerLeft: '186 sales', footerRight: '39% of total' },
  ];
}
