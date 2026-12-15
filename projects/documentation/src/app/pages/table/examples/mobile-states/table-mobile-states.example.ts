import { DasarButtonComponent, DasarTableComponent, DasarTableColumn } from 'dasar-ui';
import { Component, DestroyRef, inject, signal } from '@angular/core';

@Component({
  styles: [
    ':host { display: block; min-width: 0; width: 100%; max-width: 100%; box-sizing: border-box; }',
    'dasar-table { min-width: 0; max-width: 100%; box-sizing: border-box; }',
    'dasar-button { flex: 1; min-width: max-content; }',
  ],
  imports: [DasarButtonComponent, DasarTableComponent],
  templateUrl: './table-mobile-states.example.html',
  selector: 'app-table-mobile-states',
  standalone: true,
})
export class TableMobileStatesExample {
  protected columns: DasarTableColumn[] = [
    { key: 'name', label: 'Name', primary: true },
    { key: 'role', label: 'Role' },
    { key: 'status', label: 'Status' },
  ];

  protected originalData = [
    { name: 'Maya Chen', role: 'Designer', status: 'Active' },
    { name: 'Arif Rahman', role: 'Engineer', status: 'Active' },
    { name: 'Sofia Garcia', role: 'Manager', status: 'Away' },
  ];
  protected data = signal([...this.originalData]);
  protected state = signal<'data' | 'loading' | 'error' | 'empty'>('data');
  private retryTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.retryTimer));
  }

  protected showState(state: 'loading' | 'error' | 'empty'): void {
    clearTimeout(this.retryTimer);
    this.data.set([]);
    this.state.set(state);
  }

  protected retry(): void {
    this.showState('loading');
    this.retryTimer = setTimeout(() => this.fillData(), 800);
  }

  protected fillData(): void {
    clearTimeout(this.retryTimer);
    this.data.set([...this.originalData]);
    this.state.set('data');
  }
}
