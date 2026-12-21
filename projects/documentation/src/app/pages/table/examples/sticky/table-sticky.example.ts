import { Component } from '@angular/core';
import { DasarTableComponent, DasarTableColumn } from 'dasar-ui';

@Component({
  styles: [
    ':host { display: block; min-width: 0; width: 100%; max-width: 100%; box-sizing: border-box; }',
    'dasar-table { min-width: 0; max-width: 100%; box-sizing: border-box; }',
  ],
  imports: [DasarTableComponent],
  templateUrl: './table-sticky.example.html',
  selector: 'app-table-sticky',
  standalone: true,
})
export class TableStickyExample {
  protected columns: DasarTableColumn[] = [
    { key: 'region', label: 'Region', sticky: true, width: '200px' },
    ...Array.from({ length: 8 }, (_, index) => ({
      key: 'quarter' + index,
      label: 'Q' + (index % 4 + 1) + ' ' + (2025 + Math.floor(index / 4)),
      numeric: true,
    })),
  ];
  protected regions = [
    'North America', 'South America', 'Northern Europe', 'Southern Europe',
    'Western Europe', 'Eastern Europe', 'East Asia', 'South Asia',
    'Southeast Asia', 'Central Asia', 'Middle East', 'North Africa',
    'Southern Africa', 'Oceania',
  ].map((region, rowIndex) => ({
    region,
    ...Object.fromEntries(Array.from({ length: 8 }, (_, index) => [
      'quarter' + index, 1200 + rowIndex * 135 + index * 240,
    ])),
  }));
}
