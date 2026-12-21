import { Component } from '@angular/core';
import { DasarSummaryCardComponent, DasarSummaryGroupComponent } from 'dasar-ui';

@Component({
  templateUrl: './long-values.example.html',
  selector: 'app-summary-card-long-values-example',
  imports: [DasarSummaryCardComponent, DasarSummaryGroupComponent],
  standalone: true,
})
export class SummaryCardLongValuesExample {}

