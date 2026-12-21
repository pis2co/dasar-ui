import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarTable, DasarTableColumn, DasarTableExpandedSlot } from './dasar-table';

@Component({
  selector: 'test-table-sticky-host',
  standalone: true,
  imports: [DasarTable, DasarTableExpandedSlot],
  template: `<dasar-table
    [data]="rows"
    [columns]="columns()"
    [expandable]="expandable()"
    [sticky-header]="stickyHeader()"
    [max-height]="maxHeight()"
  >
    <ng-template expanded-slot let-row><div class="detail">{{ row.name }}</div></ng-template>
  </dasar-table>`,
})
class TableHost {
  rows = [{ id: 1, name: 'Alpha', price: 10 }, { id: 2, name: 'Beta', price: 20 }];
  columns = signal<DasarTableColumn[]>([{ key: 'name', label: 'Name' }, { key: 'price', label: 'Price' }]);
  expandable = signal(false);
  stickyHeader = signal(false);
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
    for (const name of ['sticky-header', 'sticky-columns', 'has-max-height']) {
      expect(containerOf(fixture).classList).not.toContain(name);
    }
  });

  it('adds the sticky-header class when enabled', async () => {
    fixture.componentInstance.stickyHeader.set(true);
    await fixture.whenStable();
    expect(containerOf(fixture).classList).toContain('sticky-header');
  });

  it('pins several left columns using true and left', async () => {
    fixture.componentInstance.columns.set([
      { key: 'id', sticky: true },
      { key: 'name', sticky: 'left' },
      { key: 'price' },
    ]);
    await fixture.whenStable();
    expect(containerOf(fixture).classList).toContain('sticky-columns');
    expect(fixture.nativeElement.querySelectorAll('thead .sticky-left-cell').length).toBe(2);
    expect(cell('thead th:nth-child(2)').classList).toContain('sticky-left-edge');
    expect(cell('thead th:first-child').classList).not.toContain('sticky-left-edge');
    const width = cell('thead th:first-child').getBoundingClientRect().width;
    expect(containerOf(fixture).style.getPropertyValue('--dasar-table-sticky-left-1')).toBe(`${width}px`);
  });

  it('stacks several right columns and shadows only the inner edge', async () => {
    fixture.componentInstance.columns.set([
      { key: 'id' },
      { key: 'name', sticky: 'right' },
      { key: 'price', sticky: 'right' },
    ]);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('thead .sticky-right-cell').length).toBe(2);
    expect(cell('thead th:nth-child(2)').classList).toContain('sticky-right-edge');
    expect(cell('thead th:last-child').classList).not.toContain('sticky-right-edge');
    const width = cell('thead th:last-child').getBoundingClientRect().width;
    expect(containerOf(fixture).style.getPropertyValue('--dasar-table-sticky-right-1')).toBe(`${width}px`);
    expect(getComputedStyle(cell('thead th:last-child')).right)
      .toMatch(/^(0(px)?|var\(--dasar-table-sticky-right-2, 0px\))$/);
  });

  it('combines a left pinned column with a right pinned column', async () => {
    fixture.componentInstance.columns.set([{ key: 'name', sticky: true }, { key: 'price', sticky: 'right' }]);
    await fixture.whenStable();
    expect(firstBodyCell().classList).toContain('sticky-left-cell');
    expect(cell('tr.dasar-table-row > td:last-child').classList).toContain('sticky-right-cell');
  });

  it('does not pin columns with sticky false', async () => {
    fixture.componentInstance.columns.set([{ key: 'name', sticky: false }, { key: 'price' }]);
    await fixture.whenStable();
    expect(containerOf(fixture).classList).not.toContain('sticky-columns');
    expect(firstBodyCell().classList).not.toContain('sticky-left-cell');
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
    fixture.componentInstance.columns.update((columns) => columns.map((col, index) =>
      index === 0 ? { ...col, sticky: true } : col));
    await fixture.whenStable();
    const style = getComputedStyle(firstBodyCell());
    expect(style.position).toBe('sticky');
    expect(style.zIndex).toBe('2');
    expect(style.left).toMatch(/^(0(px)?|var\(--dasar-table-sticky-left-0, 0px\))$/);
  });

  it('sticks the first header cell at layer 4 for a sticky column', async () => {
    fixture.componentInstance.columns.update((columns) => columns.map((col, index) =>
      index === 0 ? { ...col, sticky: true } : col));
    await fixture.whenStable();
    const style = getComputedStyle(firstHeader());
    expect(style.position).toBe('sticky');
    expect(style.zIndex).toBe('4');
  });

  it('keeps the corner above other sticky headers', async () => {
    fixture.componentInstance.stickyHeader.set(true);
    fixture.componentInstance.columns.update((columns) => columns.map((col, index) =>
      index === 0 ? { ...col, sticky: true } : col));
    await fixture.whenStable();
    expect(getComputedStyle(cell('thead th:nth-child(2)')).zIndex).toBe('3');
    expect(getComputedStyle(firstHeader()).zIndex).toBe('4');
  });

  it('does not stick the first body cell when disabled', () => {
    expect(getComputedStyle(firstBodyCell()).position).not.toBe('sticky');
  });

  it('does not stick the expanded detail cell', async () => {
    fixture.componentInstance.columns.update((columns) => columns.map((col, index) =>
      index === 0 ? { ...col, sticky: true } : col));
    fixture.componentInstance.expandable.set(true);
    await fixture.whenStable();
    (fixture.nativeElement.querySelector('.expand-col-cell dasar-button button') as HTMLButtonElement).click();
    await fixture.whenStable();
    const expandedCell = cell('td.expanded-cell');
    expect(expandedCell).not.toBeNull();
    expect(getComputedStyle(expandedCell).position).not.toBe('sticky');
  });

  it('uses the sticky background token for the first body cell', async () => {
    fixture.componentInstance.columns.update((columns) => columns.map((col, index) =>
      index === 0 ? { ...col, sticky: true } : col));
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
