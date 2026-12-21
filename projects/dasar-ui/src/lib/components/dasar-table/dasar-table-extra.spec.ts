import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DasarTable, DasarTableColumn, DasarTableExpandedSlot, DasarTableHeaderSlot, DasarTableResponsive } from './dasar-table';
import { tableMap } from '../../services/theme.service';

type Row = { id: number; name: string; price: number };

@Component({
  selector: 'test-table-extra-host',
  standalone: true,
  imports: [DasarTable, DasarTableExpandedSlot],
  template: `<dasar-table
    [data]="data()"
    [columns]="columns()"
    [loading]="loading()"
    [sortKey]="sortKey()"
    [expandable]="expandable()"
    [row-selected]="rowSelected()"
    [striped]="striped()"
    [sticky-header]="stickyHeader()"
    [responsive]="responsive()"
    [max-height]="maxHeight()"
    [seamless]="seamless()"
  >
    <ng-template expanded-slot let-row><div class="detail">{{ row.name }}</div></ng-template>
  </dasar-table>`,
})
class TableHost {
  data = signal<Row[]>([{ id: 1, name: 'Alpha', price: 10 }, { id: 2, name: 'Beta', price: 20 }]);
  columns = signal<DasarTableColumn[]>([
    { key: 'name', label: 'Name' },
    { key: 'price', label: 'Price', numeric: false },
  ]);
  loading = signal(false);
  sortKey = signal<string | null>(null);
  expandable = signal(false);
  rowSelected = signal<((row: Row, index: number) => boolean) | null>(null);
  striped = signal(false);
  stickyHeader = signal(false);
  responsive = signal<DasarTableResponsive>('scroll');
  maxHeight = signal<string | null>(null);
  seamless = signal(false);
}

@Component({
  selector: 'test-table-extra-header-host',
  standalone: true,
  imports: [DasarTable, DasarTableHeaderSlot],
  template: `<dasar-table [data]="data" [columns]="columns">
    <thead header-slot><tr><th class="custom-header">Custom price</th></tr></thead>
  </dasar-table>`,
})
class HeaderHost {
  data = [{ price: 10 }];
  columns: DasarTableColumn[] = [{ key: 'price', label: 'Price', numeric: true }];
}

const styleText = () => Array.from(document.querySelectorAll('style'))
  .map((style) => style.textContent ?? '').join(' ').replace(/\s+/g, ' ');

describe('DasarTable extra coverage', () => {
  let fixture: ComponentFixture<TableHost>;
  let table: DasarTable;
  const bodyRows = () => Array.from(
    fixture.nativeElement.querySelectorAll('tr.dasar-table-row'),
  ) as HTMLTableRowElement[];
  const container = () => fixture.nativeElement.querySelector('.dasar-table-container') as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TableHost, HeaderHost] }).compileComponents();
    fixture = TestBed.createComponent(TableHost);
    await fixture.whenStable();
    table = fixture.debugElement.query(By.directive(DasarTable)).componentInstance;
  });

  it('preserves explicit center alignment on a numeric column', () => {
    expect(table.columnAlign({ key: 'a', numeric: true, align: 'center' })).toBe('center');
  });

  it('preserves an empty cell label (unverified inference)', () => {
    expect(table.getColCellLabel({ key: 'x', label: '' })).toBe('');
  });

  it('keeps selection and striping together (unverified inference)', async () => {
    fixture.componentInstance.rowSelected.set((row) => row.id === 1);
    fixture.componentInstance.striped.set(true);
    await fixture.whenStable();
    expect(bodyRows()[0].classList).toContain('selected');
    expect(fixture.nativeElement.querySelector('table').classList).toContain('striped');
  });

  it('renders only a state row while loading with a sticky first column', async () => {
    fixture.componentInstance.loading.set(true);
    fixture.componentInstance.columns.update((columns) => columns.map((col, index) =>
      index === 0 ? { ...col, sticky: true } : col));
    await fixture.whenStable();
    expect(container().classList).toContain('sticky-columns');
    expect(bodyRows()).toHaveLength(0);
    expect(fixture.nativeElement.querySelector('tr.state-row')).not.toBeNull();
  });

  it('spans the empty state across columns with a sticky header (unverified inference)', async () => {
    fixture.componentInstance.data.set([]);
    fixture.componentInstance.stickyHeader.set(true);
    await fixture.whenStable();
    const cell = fixture.nativeElement.querySelector('td.state-cell') as HTMLTableCellElement;
    expect(container().classList).toContain('sticky-header');
    expect(cell).not.toBeNull();
    expect(cell.colSpan).toBe(fixture.componentInstance.columns().length);
    expect(bodyRows()).toHaveLength(0);
  });

  it('keeps the expansion cell first without a label when sticky (unverified inference)', async () => {
    fixture.componentInstance.expandable.set(true);
    fixture.componentInstance.columns.update((columns) => columns.map((col, index) =>
      index === 0 ? { ...col, sticky: true } : col));
    await fixture.whenStable();
    expect(container().classList).toContain('sticky-columns');
    const cell = bodyRows()[0].cells[0];
    expect(cell.classList).toContain('expand-col-cell');
    expect(cell.hasAttribute('data-label')).toBe(false);
  });

  it('labels only data cells in expandable stack mode (unverified inference)', async () => {
    fixture.componentInstance.expandable.set(true);
    fixture.componentInstance.responsive.set('stack');
    await fixture.whenStable();
    expect(container().classList).toContain('responsive-stack');
    expect(bodyRows()).toHaveLength(2);
    for (const row of bodyRows()) {
      expect(row.cells).toHaveLength(fixture.componentInstance.columns().length + 1);
      expect(row.cells[0].classList).toContain('expand-col-cell');
      expect(row.cells[0].hasAttribute('data-label')).toBe(false);
      expect(Array.from(row.cells).slice(1).every((cell) => cell.hasAttribute('data-label'))).toBe(true);
    }
  });

  it('omits the bounded height class for an empty maxHeight', async () => {
    fixture.componentInstance.maxHeight.set('320px');
    await fixture.whenStable();
    expect(container().classList).toContain('has-max-height');
    fixture.componentInstance.maxHeight.set('');
    await fixture.whenStable();
    expect(container().classList).not.toContain('has-max-height');
  });

  it('updates the Price header when numeric changes at runtime', async () => {
    const priceHeader = () => fixture.nativeElement.querySelectorAll('thead th')[1] as HTMLElement;
    expect(priceHeader().textContent).toContain('Price');
    expect(priceHeader().classList).not.toContain('numeric');
    fixture.componentInstance.columns.update((columns) => columns.map((column) =>
      column.key === 'price' ? { ...column, numeric: true } : column,
    ));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(priceHeader().classList).toContain('numeric');
  });

  it('keeps numeric and sortable classes with a sort indicator', async () => {
    fixture.componentInstance.columns.set([{ key: 'price', label: 'Price', numeric: true, sortable: true }]);
    fixture.componentInstance.sortKey.set('price');
    await fixture.whenStable();
    const header = fixture.nativeElement.querySelector('thead th') as HTMLElement;
    expect(header.classList).toContain('numeric');
    expect(header.classList).toContain('sortable');
    expect(header.querySelector('.sort-indicator')).not.toBeNull();
  });

  it('keeps numeric cells in a seamless container', async () => {
    fixture.componentInstance.columns.set([{ key: 'price', label: 'Price', numeric: true }]);
    fixture.componentInstance.seamless.set(true);
    await fixture.whenStable();
    expect(bodyRows()[0].cells[0].classList).toContain('numeric');
    expect(container().classList).toContain('seamless');
    expect(styleText()).toContain('font-variant-numeric: tabular-nums');
  });

  it('leaves projected headers without generated numeric classes (unverified inference)', async () => {
    const headerFixture = TestBed.createComponent(HeaderHost);
    await headerFixture.whenStable();
    expect(headerFixture.nativeElement.querySelector('th.custom-header')?.textContent).toBe('Custom price');
    expect(headerFixture.nativeElement.querySelectorAll('th')).toHaveLength(1);
    expect(headerFixture.nativeElement.querySelectorAll('th.numeric')).toHaveLength(0);
  });

  it('maps every table token to a unique CSS variable', () => {
    expect(new Set(Object.values(tableMap)).size).toBe(Object.keys(tableMap).length);
  });
});
