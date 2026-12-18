import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DasarTable, DasarTableColumn, DasarTableExpandedSlot } from './dasar-table';

@Component({
  selector: 'test-table-host',
  standalone: true,
  imports: [DasarTable, DasarTableExpandedSlot],
  template: `<dasar-table
    [data]="rows"
    [columns]="columns()"
    [expandable]="expandable()"
    [responsive]="responsive()"
  >
    <ng-template expanded-slot let-row><div class="detail">{{ row.name }}</div></ng-template>
  </dasar-table>`,
})
class TableHost {
  rows = [{ id: 1, name: 'Alpha', price: 10 }, { id: 2, name: 'Beta', price: 20 }];
  columns = signal<DasarTableColumn[]>([{ key: 'name', label: 'Name' }, { key: 'price', label: 'Price' }]);
  expandable = signal(false);
  responsive = signal<'scroll' | 'stack'>('scroll');
}

const containerOf = (fixture: ComponentFixture<unknown>) =>
  fixture.nativeElement.querySelector('.dasar-table-container') as HTMLElement;

const styleText = () => Array.from(document.querySelectorAll('style'))
  .map((style) => style.textContent ?? '').join(' ').replace(/\s+/g, ' ');

const mobileStyles = () => {
  const styles = styleText();
  const marker = '@media (max-width: 767.98px)';
  expect(styles).toContain(marker);
  return styles.substring(styles.indexOf(marker) + marker.length);
};

describe('DasarTable responsive and touch targets', () => {
  let fixture: ComponentFixture<TableHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TableHost] }).compileComponents();
    fixture = TestBed.createComponent(TableHost);
    await fixture.whenStable();
  });

  it('defaults to a container without responsive-stack', async () => {
    const table = TestBed.createComponent(DasarTable);
    await table.whenStable();
    expect(containerOf(table).classList).not.toContain('responsive-stack');
  });

  it('adds responsive-stack for stack mode', async () => {
    fixture.componentInstance.responsive.set('stack');
    await fixture.whenStable();
    expect(containerOf(fixture).classList).toContain('responsive-stack');
  });

  it('omits responsive-stack for explicit scroll mode', () => {
    expect(containerOf(fixture).classList).not.toContain('responsive-stack');
  });

  it('labels every body data cell with its column label', () => {
    const rows = fixture.nativeElement.querySelectorAll('tbody tr.dasar-table-row') as NodeListOf<HTMLTableRowElement>;
    expect(rows.length).toBe(2);
    for (const row of Array.from(rows)) {
      expect(Array.from(row.querySelectorAll('td')).map((cell) => cell.getAttribute('data-label')))
        .toEqual(['Name', 'Price']);
    }
  });

  it('uses the column key when its label is absent', async () => {
    fixture.componentInstance.columns.set([{ key: 'code' }]);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('tbody td').getAttribute('data-label')).toBe('code');
  });

  it('returns the label or key from getColCellLabel', () => {
    const table = fixture.debugElement.query(By.directive(DasarTable)).componentInstance as DasarTable;
    expect(table.getColCellLabel({ key: 'x', label: 'Ex' })).toBe('Ex');
    expect(table.getColCellLabel({ key: 'x' })).toBe('x');
  });

  it('keeps display out of the expand cell inline style', async () => {
    fixture.componentInstance.expandable.set(true);
    await fixture.whenStable();
    const cell = fixture.nativeElement.querySelector('td.expand-col-cell') as HTMLElement;
    expect(cell).not.toBeNull();
    expect(cell.getAttribute('style') ?? '').not.toContain('display');
  });

  it('keeps the expand header width out of inline style', async () => {
    fixture.componentInstance.expandable.set(true);
    await fixture.whenStable();
    const header = fixture.nativeElement.querySelector('th.expand-col-header') as HTMLElement;
    expect(header).not.toBeNull();
    expect(header.getAttribute('style') ?? '').not.toContain('width: 40px');
  });

  it('defines the mobile media breakpoint', () => {
    expect(styleText()).toContain('@media (max-width: 767.98px)');
  });

  it('defines stacked label grids and token touch heights in mobile styles', () => {
    const styles = mobileStyles();
    for (const rule of ['.responsive-stack', 'attr(data-label)', 'display: grid', 'grid-template-columns: minmax(0, 1fr) auto',
      'min-height: var(--dasar-table-touch-target, 40px)']) {
      expect(styles).toContain(rule);
    }
  });

  it('visually hides the mobile stack header without removing its display', () => {
    const styles = mobileStyles();
    const headerRules = Array.from(styles.matchAll(/([^{}]*thead[^{}]*)\{([^{}]*)\}/g));
    expect(headerRules.length).toBeGreaterThan(0);
    expect(headerRules.some((rule) => rule[2].includes('clip: rect(0 0 0 0)'))).toBe(true);
    for (const rule of headerRules) {
      expect(rule[2]).not.toMatch(/display:\s*none/);
    }
  });

  it('defines mobile expand control touch widths', () => {
    const styles = mobileStyles();
    const rules = Array.from(styles.matchAll(/([^{}]*\.expand-col-cell[^{}]*)\{([^{}]*)\}/g));
    expect(rules.some((rule) => rule[2].includes('min-width: var(--dasar-table-touch-target, 40px)')))
      .toBe(true);
  });

  it('defines the expand cell width outside the mobile media block', () => {
    const styles = styleText().split('@media (max-width: 767.98px)')[0];
    const rules = Array.from(styles.matchAll(/([^{}]*\.expand-col-cell[^{}]*)\{([^{}]*)\}/g));
    expect(rules.some((rule) => /(?:^|[;\s])width:\s*40px(?:;|\s|$)/.test(rule[2]))).toBe(true);
  });

  it('keeps table thead tbody and tr elements in stack mode', async () => {
    fixture.componentInstance.responsive.set('stack');
    await fixture.whenStable();
    for (const selector of ['table', 'thead', 'tbody', 'tr']) {
      expect(containerOf(fixture).querySelector(selector)).not.toBeNull();
    }
  });
});
