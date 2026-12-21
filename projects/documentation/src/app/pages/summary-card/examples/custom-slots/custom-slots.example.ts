import { Component } from '@angular/core';
import { DasarSummaryCardComponent, DasarSummaryGroupComponent } from 'dasar-ui';

@Component({
  templateUrl: './custom-slots.example.html',
  selector: 'app-summary-card-custom-slots-example',
  imports: [DasarSummaryCardComponent, DasarSummaryGroupComponent],
  standalone: true,
})
export class SummaryCardCustomSlotsExample {
  protected readonly cards = [
    { label: 'Target budget', status: 'Annual', tone: null, value: '$8.4m', percent: null, footerLeft: '2026 plan', footerRight: '12 months' },
    { label: 'Realised YTD', status: 'In progress', tone: 'warning', value: '$5.9m', percent: 70, footerLeft: 'Target $8.4m', footerRight: 'Remaining $2.5m' },
    { label: 'Auction realisation', status: 'Auction', tone: 'info', value: '$3.6m', percent: null, footerLeft: '24 auctions', footerRight: '61% of total' },
    { label: 'Retail realisation', status: 'On track', tone: 'success', value: '$2.3m', percent: null, footerLeft: '186 sales', footerRight: '39% of total' },
  ];
}

