import { Component } from '@angular/core';
import { DasarEllipsisComponent } from 'dasar-ui';

@Component({
  templateUrl: './ellipsis-details-list.example.html',
  selector: 'app-ellipsis-details-list-example',
  imports: [DasarEllipsisComponent],
  standalone: true,
  styles: [`
    :host { display: block; width: 100%; }
    .ellipsis-details {
      width: 100%;
      box-sizing: border-box;
      margin: 0;
      border: 1px solid var(--dasar-theme-border-subtle-color);
      border-radius: var(--dasar-radius-lg);
      background: var(--dasar-theme-bg-surface-color);
    }
    .ellipsis-details-row {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      align-items: center;
      gap: var(--dasar-space-4);
      padding: var(--dasar-space-3) var(--dasar-space-4);
    }
    .ellipsis-details-row + .ellipsis-details-row {
      border-top: 1px solid var(--dasar-theme-border-subtle-color);
    }
    dt { color: var(--dasar-theme-text-secondary-color); }
    dd {
      min-width: 0;
      margin: 0;
      text-align: end;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }
  `],
})
export class EllipsisDetailsListExample {}
