import { Component } from '@angular/core';
import { DasarSummaryCardComponent, DasarSummaryGroupComponent } from 'dasar-ui';

@Component({
  templateUrl: './mobile-scroll.example.html',
  selector: 'app-summary-card-mobile-scroll-example',
  imports: [DasarSummaryCardComponent, DasarSummaryGroupComponent],
  standalone: true,
})
export class SummaryCardMobileScrollExample {}

