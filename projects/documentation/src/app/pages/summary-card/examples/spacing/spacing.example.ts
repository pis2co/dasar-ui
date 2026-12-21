import { Component } from '@angular/core';
import { DasarSummaryCardComponent, DasarSummaryGroupComponent, DasarSummaryCardRow } from 'dasar-ui';

@Component({
  templateUrl: './spacing.example.html',
  selector: 'app-summary-card-spacing-example',
  imports: [DasarSummaryCardComponent, DasarSummaryGroupComponent],
  standalone: true,
})
export class SummaryCardSpacingExample {
  protected readonly ratingRows: DasarSummaryCardRow[] = [
    { kicker: 'Aktual', label: 'Peringkat saat ini', value: 'AA' },
    { kicker: 'Prediksi', label: 'Peringkat berikutnya', value: 'BBB' },
  ];

  protected readonly scoreRows: DasarSummaryCardRow[] = [
    { kicker: 'Aktual', label: 'Skor saat ini', value: '71' },
    { kicker: 'Prediksi', label: 'Skor berikutnya', value: '74' },
  ];
}

