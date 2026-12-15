import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarTable, DasarTableColumn, DasarTableExpandedSlot } from './dasar-table';

@Component({
  selector: 'test-table-sticky-host',
  standalone: true,
  imports: [DasarTable, DasarTableExpandedSlot],
  template: `<dasar-table
    [data]="rows"
    [columns]="columns"
    [expandable]="expandable()"
    [sticky-header]="stickyHeader()"
    [sticky-first-column]="stickyFirstColumn()"
    [max-height]="maxHeight()"
  >
    <ng-template expanded-slot let-row><div class="detail">{{ row.name }}</div></ng-template>
  </dasar-table>`,
})
class TableHost {
  rows = [{ id: 1, name: 'Alpha', price: 10 }, { id: 2, name: 'Beta', price: 20 }];
  columns: DasarTableColumn[] = [{ key: 'name', label: 'Name' }, { key: 'price', label: 'Price' }];
  expandable = signal(false);
  stickyHeader = signal(false);
  stickyFirstColumn = signal(false);
  maxHeight = signal<string | null>(null);
}

const containerOf = (fixture: ComponentFixture<TableHost>) =>
  fixture.nativeElement.querySelector('.dasar-table-container') as HTMLElement;

const styleText = () => Array.from(document.querySelectorAll('style'))
  .map((style) => style.textContent ?? '').join(' ').replace(/\s+/g, ' ');

describe('DasarTable sticky and scroll', () => {
  let fixture: ComponentFixture<TableHost>;
  const cell = (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement;
  const firstHeader = () => cell('thead th');
  const firstBodyCell = () => cell('tr.dasar-table-row > td:first-child');

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TableHost] }).compileComponents();
    fixture = TestBed.createComponent(TableHost);
    await fixture.whenStable();
  });

  it('defaults to no sticky or max height classes', () => {
    for (const name of ['sticky-header', 'sticky-first-column', 'has-max-height']) {
      expect(containerOf(fixture).classList).not.toContain(name);
    }
  });

  it('adds the sticky-header class when enabled', async () => {
    fixture.componentInstance.stickyHeader.set(true);
    await fixture.whenStable();
    expect(containerOf(fixture).classList).toContain('sticky-header');
  });

  it('adds the sticky-first-column class when enabled', async () => {
    fixture.componentInstance.stickyFirstColumn.set(true);
    await fixture.whenStable();
    expect(containerOf(fixture).classList).toContain('sticky-first-column');
  });

  it('applies max height to the wrapper and container class', async () => {
    fixture.componentInstance.maxHeight.set('320px');
    await fixture.whenStable();
    expect(cell('.dasar-table-wrapper').style.maxHeight).toBe('320px');
    expect(containerOf(fixture).classList).toContain('has-max-height');
  });

  it('clears wrapper max height and container class when null', async () => {
    fixture.componentInstance.maxHeight.set('320px');
    await fixture.whenStable();
    fixture.componentInstance.maxHeight.set(null);
    await fixture.whenStable();
    expect(cell('.dasar-table-wrapper').style.maxHeight).toBe('');
    expect(containerOf(fixture).classList).not.toContain('has-max-height');
  });

  it('sticks header cells to the top at layer 3', async () => {
    fixture.componentInstance.stickyHeader.set(true);
    await fixture.whenStable();
    const style = getComputedStyle(firstHeader());
    expect(style.position).toBe('sticky');
    expect(style.zIndex).toBe('3');
    expect(style.top).toMatch(/^0(px)?$/);
  });

  it('sticks the first body cell to the left at layer 2', async () => {
    fixture.componentInstance.stickyFirstColumn.set(true);
    await fixture.whenStable();
    const style = getComputedStyle(firstBodyCell());
    expect(style.position).toBe('sticky');
    expect(style.zIndex).toBe('2');
    expect(style.left).toMatch(/^0(px)?$/);
  });

  it('sticks the first header cell at layer 4 for a sticky column', async () => {
    fixture.componentInstance.stickyFirstColumn.set(true);
    await fixture.whenStable();
    const style = getComputedStyle(firstHeader());
    expect(style.position).toBe('sticky');
    expect(style.zIndex).toBe('4');
  });

  it('keeps the corner above other sticky headers', async () => {
    fixture.componentInstance.stickyHeader.set(true);
    fixture.componentInstance.stickyFirstColumn.set(true);
    await fixture.whenStable();
    expect(getComputedStyle(cell('thead th:nth-child(2)')).zIndex).toBe('3');
    expect(getComputedStyle(firstHeader()).zIndex).toBe('4');
  });

  it('does not stick the first body cell when disabled', () => {
    expect(getComputedStyle(firstBodyCell()).position).not.toBe('sticky');
  });

  it('does not stick the expanded detail cell', async () => {
    fixture.componentInstance.stickyFirstColumn.set(true);
    fixture.componentInstance.expandable.set(true);
    await fixture.whenStable();
    (fixture.nativeElement.querySelector('.expand-col-cell dasar-button button') as HTMLButtonElement).click();
    await fixture.whenStable();
    const expandedCell = cell('td.expanded-cell');
    expect(expandedCell).not.toBeNull();
    expect(getComputedStyle(expandedCell).position).not.toBe('sticky');
  });

  it('uses the sticky background token for the first body cell', async () => {
    fixture.componentInstance.stickyFirstColumn.set(true);
    await fixture.whenStable();
    const style = getComputedStyle(firstBodyCell());
    expect(style.backgroundColor + ' ' + style.background).toContain('var(--dasar-table-sticky-background');
  });

  it('declares column and header shadows using component tokens', () => {
    expect(styleText()).toMatch(/box-shadow:\s*var\(--dasar-table-sticky-column-shadow/);
    expect(styleText()).toMatch(/box-shadow:\s*var\(--dasar-table-sticky-header-shadow/);
  });

  it('enables vertical overflow for max height tables', () => {
    expect(styleText()).toMatch(/\.has-max-height\s+\.dasar-table-wrapper\s*\{[^}]*overflow-y:\s*auto/);
  });
});
