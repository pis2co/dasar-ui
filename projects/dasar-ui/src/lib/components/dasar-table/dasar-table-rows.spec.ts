import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { vi } from 'vitest';
import { DasarTable, DasarTableColumn, DasarTableExpandedSlot } from './dasar-table';

type Row = { id: number; name: string; price: number };

@Component({
  selector: 'test-table-host',
  standalone: true,
  imports: [DasarTable, DasarTableExpandedSlot],
  template: `<dasar-table
    [data]="rows"
    [columns]="columns"
    [expandable]="expandable()"
    [row-selected]="rowSelected()"
    [seamless]="seamless()"
  >
    <ng-template expanded-slot let-row><div class="detail">{{ row.name }}</div></ng-template>
  </dasar-table>`,
})
class TableHost {
  rows: Row[] = [{ id: 1, name: 'Alpha', price: 10 }, { id: 2, name: 'Beta', price: 20 }];
  columns: (DasarTableColumn & { numeric?: boolean })[] = [
    { key: 'name', label: 'Name' },
    { key: 'price', label: 'Price', numeric: true },
  ];
  expandable = signal(false);
  rowSelected = signal<((row: Row, index: number) => boolean) | null>(null);
  seamless = signal(false);
}

const styleText = () => Array.from(document.querySelectorAll('style'))
  .map((style) => style.textContent ?? '').join(' ').replace(/\s+/g, ' ');

describe('DasarTable rows, columns and surfaces', () => {
  let fixture: ComponentFixture<TableHost>;
  let table: DasarTable;
  const bodyRows = () => Array.from(
    fixture.nativeElement.querySelectorAll('tr.dasar-table-row'),
  ) as HTMLTableRowElement[];
  const container = () => fixture.nativeElement.querySelector('.dasar-table-container') as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TableHost] }).compileComponents();
    fixture = TestBed.createComponent(TableHost);
    await fixture.whenStable();
    table = fixture.debugElement.query(By.directive(DasarTable)).componentInstance;
  });

  it('leaves every body row unselected when rowSelected defaults to null', () => {
    expect(bodyRows()).toHaveLength(2);
    expect(bodyRows().every((row) => !row.classList.contains('selected'))).toBe(true);
  });

  it('selects only the second body row when its id matches', async () => {
    fixture.componentInstance.rowSelected.set((row) => row.id === 2);
    await fixture.whenStable();
    expect(bodyRows().map((row) => row.classList.contains('selected'))).toEqual([false, true]);
  });

  it('passes the row and index to rowSelected and selects the matching index', async () => {
    const selected = vi.fn((_row: Row, index: number) => index === 0);
    fixture.componentInstance.rowSelected.set(selected);
    await fixture.whenStable();
    expect(selected).toHaveBeenCalledWith(fixture.componentInstance.rows[0], 0);
    expect(bodyRows().map((row) => row.classList.contains('selected'))).toEqual([true, false]);
  });

  it('returns false from isRowSelected when rowSelected is null', () => {
    expect(table.isRowSelected(fixture.componentInstance.rows[0], 0)).toBe(false);
  });

  it('recognizes only explicitly numeric columns', () => {
    expect(table.isNumericColumn({ key: 'a', numeric: true })).toBe(true);
    expect(table.isNumericColumn({ key: 'a' })).toBe(false);
  });

  it('resolves numeric alignment while preserving explicit alignment', () => {
    expect(table.columnAlign({ key: 'a', numeric: true })).toBe('right');
    expect(table.columnAlign({ key: 'a', numeric: true, align: 'left' })).toBe('left');
    expect(table.columnAlign({ key: 'a' })).toBe('left');
    expect(table.columnAlign({ key: 'a', align: 'center' })).toBe('center');
  });

  it('marks and right aligns numeric headers and cells while keeping text left aligned', () => {
    const headers = Array.from(fixture.nativeElement.querySelectorAll('thead th')) as HTMLElement[];
    for (const cells of [headers, ...bodyRows().map((row) => Array.from(row.cells))]) {
      expect(cells[1].classList).toContain('numeric');
      expect(cells[1].style.textAlign).toBe('right');
      expect(cells[0].classList).not.toContain('numeric');
      expect(cells[0].style.textAlign).toBe('left');
    }
  });

  it('aligns numeric header content to flex-end', () => {
    const content = fixture.nativeElement.querySelectorAll('thead th .th-content')[1] as HTMLElement;
    expect(content.style.justifyContent).toBe('flex-end');
  });

  it('uses tabular numeric glyphs', () => {
    expect(styleText()).toContain('font-variant-numeric: tabular-nums');
  });

  it('defines the selected row background and indicator tokens', () => {
    const styles = styleText();
    expect(styles).toContain('tr.dasar-table-row.selected');
    expect(styles).toContain('var(--dasar-table-row-selected-background');
    expect(styles).toContain('var(--dasar-table-row-selected-indicator-width');
    expect(styles).toContain('var(--dasar-table-row-selected-indicator-color');
  });

  it('gives the expanded cell zero padding and token based background and connector', async () => {
    fixture.componentInstance.expandable.set(true);
    await fixture.whenStable();
    (fixture.nativeElement.querySelector('.expand-col-cell dasar-button button') as HTMLButtonElement).click();
    await fixture.whenStable();
    const cell = fixture.nativeElement.querySelector('td.expanded-cell') as HTMLElement;
    expect(cell).not.toBeNull();
    expect(['0', '0px']).toContain(getComputedStyle(cell).padding);
    expect(cell.querySelector('.detail')?.textContent).toBe('Alpha');
    const styles = styleText();
    expect(styles).toContain('var(--dasar-table-expanded-background');
    expect(styles).toContain('var(--dasar-table-expanded-connector-color');
    expect(styles).toContain('var(--dasar-table-expanded-connector-width');
  });

  it('uses the default header background color and border tokens', () => {
    const styles = styleText();
    expect(styles).toContain('var(--dasar-table-header-background, var(--dasar-theme-bg-hover-color)');
    expect(styles).toContain('var(--dasar-table-header-color, var(--dasar-theme-text-primary-color)');
    expect(styles).toContain('var(--dasar-table-header-border');
  });

  it('toggles the seamless container class from its false default', async () => {
    expect(container().classList).not.toContain('seamless');
    fixture.componentInstance.seamless.set(true);
    await fixture.whenStable();
    expect(container().classList).toContain('seamless');
    fixture.componentInstance.seamless.set(false);
    await fixture.whenStable();
    expect(container().classList).not.toContain('seamless');
  });

  it('removes border spacing and cell borders in seamless rules', () => {
    const styles = styleText();
    expect(styles).toMatch(/[^{}]*\.seamless[^{}]*\{[^{}]*border-spacing:\s*0(?:px)?\s*[;}]/);
    expect(styles).toMatch(/[^{}]*\.seamless[^{}]*\btd\b[^{}]*\{[^{}]*border:\s*0(?:px)?\s*[;}]/);
  });
});
