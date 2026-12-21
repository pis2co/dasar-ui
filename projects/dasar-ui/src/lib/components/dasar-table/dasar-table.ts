import { followParentStyle } from '../../utils/parent-style';
import {
  Component,
  Directive,
  Input,
  Output,
  EventEmitter,
  ContentChild,
  ContentChildren,
  QueryList,
  TemplateRef,
  ViewEncapsulation,
  booleanAttribute,
  afterEveryRender,
  HostBinding,
  inject,
  ElementRef,
  ViewChild,
  OnDestroy,
  signal,
} from '@angular/core';
import { DASAR_THEME_PROVIDER } from '../dasar-theme-provider/dasar-theme-provider';
import { DasarChipComponent, DasarChipVariantType } from '../dasar-chip/dasar-chip';
import { ClassType, StyleType, ScaleAttributeType } from '../../models/type.model';
import { DasarButtonComponent } from '../dasar-button/dasar-button';
import { DasarSkeleton } from '../dasar-skeleton/dasar-skeleton';
import { DasarAlert } from '../dasar-alert/dasar-alert';
import { DasarThemeService } from '../../services/theme.service';
import { DasarIconComponent } from '../dasar-icon/dasar-icon';
import { resolveThemeDefault } from '../../utils/common';
import { CommonModule } from '@angular/common';

export type DasarTableAppearance = 'outline' | 'filled' | 'elevated' | 'borderless';
export type DasarTableVariant = 'primary' | 'subtle';
export type DasarTableRadiusType = ScaleAttributeType;
export type DasarTableSize = Extract<ScaleAttributeType, 'sm' | 'md' | 'lg'>;
export type DasarTableSpacing = 'compact' | 'normal' | 'relaxed';
export type DasarTableSortDirection = 'asc' | 'desc' | null;
export type DasarTableResponsive = 'scroll' | 'stack' | 'cards' | 'compact';
export type DasarTableMobileLayout = 'stacked' | 'accordion' | 'scroll' | null;
export interface DasarTableColumn {
  sticky?: boolean | 'left' | 'right';
  children?: DasarTableColumn[];
  cellClass?: ClassType | ((row: any, index: number) => ClassType);
  cellStyle?: StyleType | ((row: any, index: number) => StyleType);
  align?: 'left' | 'center' | 'right';
  numeric?: boolean;
  primary?: boolean;
  headerClass?: ClassType;
  headerStyle?: StyleType;
  sortable?: boolean;
  width?: string;
  label?: string;
  key: string;
}
export interface DasarTableSortEvent {
  column: string;
  direction: DasarTableSortDirection;
}
export interface DasarTableConfig {
  data?: any[];
  columns?: DasarTableColumn[];
  fluid?: boolean;
  striped?: boolean;
  hoverable?: boolean;
  loading?: boolean;
  error?: string | null;
  retryText?: string;
  emptyActionText?: string | null;
  expandable?: boolean;
  stickyHeader?: boolean;
  maxHeight?: string | null;
  seamless?: boolean;
  responsive?: DasarTableResponsive;
  mobileLayout?: DasarTableMobileLayout;
  rowSelected?: ((row: any, index: number) => boolean) | null;
  appearance?: DasarTableAppearance;
  variant?: DasarTableVariant;
  spacing?: DasarTableSpacing;
  size?: DasarTableSize;
  sortKey?: string | null;
  sortDirection?: DasarTableSortDirection;
  radius?: DasarTableRadiusType;
  emptyTitle?: string;
  emptyDescription?: string;
  loadingText?: string;
  containerClass?: ClassType;
  containerStyle?: StyleType;
  wrapperClass?: ClassType;
  wrapperStyle?: StyleType;
  tableClass?: ClassType;
  tableStyle?: StyleType;
  headerClass?: ClassType;
  headerStyle?: StyleType;
  bodyClass?: ClassType;
  bodyStyle?: StyleType;
  paginationClass?: ClassType;
  paginationStyle?: StyleType;
}

@Directive({ selector: '[header-slot]', standalone: true })
export class DasarTableHeaderSlot {}
@Directive({ selector: '[body-slot]', standalone: true })
export class DasarTableBodySlot {}
@Directive({ selector: '[empty-slot]', standalone: true })
export class DasarTableEmptySlot {}
@Directive({ selector: '[pagination-slot]', standalone: true })
export class DasarTablePaginationSlot {}
@Directive({ selector: '[expanded-slot]', standalone: true })
export class DasarTableExpandedSlot {
  constructor(public templateRef: TemplateRef<any>) {}
}
@Directive({ selector: '[cell-slot]', standalone: true })
export class DasarTableCellDirective {
  @Input('cell-slot') columnName!: string;
  constructor(public templateRef: TemplateRef<any>) {}
}

@Component({
  imports: [CommonModule, DasarButtonComponent, DasarIconComponent, DasarSkeleton, DasarAlert],
  encapsulation: ViewEncapsulation.None,
  templateUrl: './dasar-table.html',
  styleUrls: ['./dasar-table.scss'],
  selector: 'dasar-table',
  standalone: true,
})
export class DasarTable implements OnDestroy {
  @ContentChildren(DasarTableCellDirective) cellTemplates!: QueryList<DasarTableCellDirective>;
  @ContentChild(DasarTablePaginationSlot) providedPagination?: DasarTablePaginationSlot;
  @ContentChild(DasarTableExpandedSlot) providedExpanded?: DasarTableExpandedSlot;
  @ContentChild(DasarTableHeaderSlot) providedHeader?: DasarTableHeaderSlot;
  @ContentChild(DasarTableEmptySlot) providedEmpty?: DasarTableEmptySlot;
  @ContentChild(DasarTableBodySlot) providedBody?: DasarTableBodySlot;

  private themeProvider = inject(DASAR_THEME_PROVIDER, { optional: true });
  private themeService = inject(DasarThemeService, { optional: true });

  @Input() data = resolveThemeDefault('table', 'data', [], this.themeProvider, this.themeService);
  @Input() columns = resolveThemeDefault(
    'table',
    'columns',
    [],
    this.themeProvider,
    this.themeService,
  );
  @Input({ transform: booleanAttribute }) fluid = resolveThemeDefault(
    'table',
    'fluid',
    true,
    this.themeProvider,
    this.themeService,
  );
  @Input({ transform: booleanAttribute }) striped = resolveThemeDefault(
    'table',
    'striped',
    false,
    this.themeProvider,
    this.themeService,
  );
  @Input({ transform: booleanAttribute }) hoverable = resolveThemeDefault(
    'table',
    'hoverable',
    true,
    this.themeProvider,
    this.themeService,
  );
  @Input({ transform: booleanAttribute }) loading = resolveThemeDefault(
    'table',
    'loading',
    false,
    this.themeProvider,
    this.themeService,
  );
  @Input({ transform: booleanAttribute }) expandable = resolveThemeDefault(
    'table',
    'expandable',
    false,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'sticky-header', transform: booleanAttribute }) stickyHeader: boolean = resolveThemeDefault(
    'table',
    'stickyHeader',
    false,
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'max-height' }) maxHeight: string | null = resolveThemeDefault(
    'table',
    'maxHeight',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input({ transform: booleanAttribute }) seamless: boolean = resolveThemeDefault(
    'table',
    'seamless',
    false,
    this.themeProvider,
    this.themeService,
  );
  @Input() responsive: DasarTableResponsive = resolveThemeDefault(
    'table',
    'responsive',
    'scroll',
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'mobile-layout' }) mobileLayout: DasarTableMobileLayout = resolveThemeDefault(
    'table',
    'mobileLayout',
    null,
    this.themeProvider,
    this.themeService,
  );

  get effectiveResponsive(): DasarTableResponsive {
    switch (this.mobileLayout) {
      case 'stacked': return 'cards';
      case 'accordion': return 'compact';
      case 'scroll': return 'scroll';
      default: return this.responsive;
    }
  }

  @Input({ alias: 'row-selected' }) rowSelected: ((row: any, index: number) => boolean) | null = resolveThemeDefault(
    'table',
    'rowSelected',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input() appearance = resolveThemeDefault(
    'table',
    'appearance',
    'outline',
    this.themeProvider,
    this.themeService,
  );
  @Input() variant: DasarTableVariant = resolveThemeDefault('table', 'variant', 'primary', this.themeProvider, this.themeService);
  @Input() spacing = resolveThemeDefault(
    'table',
    'spacing',
    'normal',
    this.themeProvider,
    this.themeService,
  );
  @Input() size = resolveThemeDefault('table', 'size', 'md', this.themeProvider, this.themeService);
  @Input() radius: DasarTableRadiusType = resolveThemeDefault(
    'table',
    'radius',
    'md',
    this.themeProvider,
    this.themeService,
  );
  @Input() sortKey = resolveThemeDefault(
    'table',
    'sortKey',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input() sortDirection: DasarTableSortDirection = resolveThemeDefault(
    'table',
    'sortDirection',
    null,
    this.themeProvider,
    this.themeService,
  );

  @Input() error: string | null = resolveThemeDefault('table', 'error', null, this.themeProvider, this.themeService);
  @Input({ alias: 'retry-text' }) retryText = resolveThemeDefault('table', 'retryText', 'Try again', this.themeProvider, this.themeService);
  @Input({ alias: 'empty-action-text' }) emptyActionText: string | null = resolveThemeDefault('table', 'emptyActionText', null, this.themeProvider, this.themeService);

  @Input() emptyTitle = resolveThemeDefault(
    'table',
    'emptyTitle',
    'Data empty',
    this.themeProvider,
    this.themeService,
  );
  @Input() emptyDescription = resolveThemeDefault(
    'table',
    'emptyDescription',
    'No records found',
    this.themeProvider,
    this.themeService,
  );
  @Input() loadingText = resolveThemeDefault(
    'table',
    'loadingText',
    'loading...',
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'container-class' }) containerClass = resolveThemeDefault(
    'table',
    'containerClass',
    '',
    this.themeProvider,
    this.themeService,
  );
  @Input() wrapperClass = resolveThemeDefault(
    'table',
    'wrapperClass',
    '',
    this.themeProvider,
    this.themeService,
  );
  @Input() tableClass = resolveThemeDefault(
    'table',
    'tableClass',
    '',
    this.themeProvider,
    this.themeService,
  );
  @Input() headerClass = resolveThemeDefault(
    'table',
    'headerClass',
    '',
    this.themeProvider,
    this.themeService,
  );
  @Input() bodyClass = resolveThemeDefault(
    'table',
    'bodyClass',
    '',
    this.themeProvider,
    this.themeService,
  );
  @Input() paginationClass = resolveThemeDefault(
    'table',
    'paginationClass',
    '',
    this.themeProvider,
    this.themeService,
  );
  @Input({ alias: 'container-style' }) containerStyle = resolveThemeDefault(
    'table',
    'containerStyle',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input() wrapperStyle = resolveThemeDefault(
    'table',
    'wrapperStyle',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input() tableStyle = resolveThemeDefault(
    'table',
    'tableStyle',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input() headerStyle = resolveThemeDefault(
    'table',
    'headerStyle',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input() bodyStyle = resolveThemeDefault(
    'table',
    'bodyStyle',
    null,
    this.themeProvider,
    this.themeService,
  );
  @Input() paginationStyle = resolveThemeDefault(
    'table',
    'paginationStyle',
    null,
    this.themeProvider,
    this.themeService,
  );

  @Output() onRowClick = new EventEmitter<{ row: any; index: number; event: MouseEvent }>();
  @Output() onRowDblClick = new EventEmitter<{ row: any; index: number; event: MouseEvent }>();
  @Output() onRowContextMenu = new EventEmitter<{ row: any; index: number; event: MouseEvent }>();
  @Output() onSortChange = new EventEmitter<DasarTableSortEvent>();
  @Output() retry = new EventEmitter<void>();
  @Output() emptyAction = new EventEmitter<void>();
  @Output() onRowExpandChange = new EventEmitter<{ row: any; index: number; expanded: boolean }>();

  @HostBinding('class.dasar-table') readonly baseClass = true;
  expandedRows = new Set<number>();
  readonly groupHeaderHeight = signal<string | null>(null);
  private groupHeaderObserver?: ResizeObserver;
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private stickyColumnObserver?: ResizeObserver;
  private observedStickyHeaders: HTMLTableCellElement[] = [];

  private readonly stickyColumnRender = afterEveryRender(() => {
    if (!this.hasStickyColumns) {
      this.stickyColumnObserver?.disconnect();
      this.observedStickyHeaders = [];
      return;
    }
    const headers = Array.from(this.element.nativeElement.querySelectorAll<HTMLTableCellElement>(
      'thead th.sticky-left-cell, thead th.sticky-right-cell',
    ));
    if (typeof ResizeObserver !== 'undefined' &&
      (headers.length !== this.observedStickyHeaders.length ||
        headers.some((header, index) => header !== this.observedStickyHeaders[index]))) {
      this.stickyColumnObserver?.disconnect();
      this.stickyColumnObserver ??= new ResizeObserver(() => this.measureStickyColumns());
      const table = this.element.nativeElement.querySelector('table');
      if (table) this.stickyColumnObserver.observe(table);
      headers.forEach((header) => this.stickyColumnObserver!.observe(header));
    }
    this.observedStickyHeaders = headers;
    this.measureStickyColumns();
  });

  get hasStickyColumns(): boolean {
    return this.leafColumns.some((col) => col.sticky === true || col.sticky === 'left' || col.sticky === 'right');
  }

  isStickyLeft(col: DasarTableColumn): boolean {
    return col.sticky === true || col.sticky === 'left';
  }

  isStickyLeftEdge(col: DasarTableColumn): boolean {
    return col === this.leafColumns.filter((column) => this.isStickyLeft(column)).at(-1);
  }

  isStickyRightEdge(col: DasarTableColumn): boolean {
    return col === this.leafColumns.find((column) => column.sticky === 'right');
  }

  stickyLeft(col: DasarTableColumn): string | null {
    return this.isStickyLeft(col) ? `var(--dasar-table-sticky-left-${this.leafColumns.indexOf(col)}, 0px)` : null;
  }

  stickyRight(col: DasarTableColumn): string | null {
    return col.sticky === 'right' ? `var(--dasar-table-sticky-right-${this.leafColumns.indexOf(col)}, 0px)` : null;
  }

  private measureStickyColumns(): void {
    const container = this.element.nativeElement.querySelector<HTMLElement>('.dasar-table-container');
    if (!container) return;
    const columns = this.leafColumns;
    let left = 0;
    let right = 0;
    for (let index = 0; index < columns.length; index++) {
      if (!this.isStickyLeft(columns[index])) continue;
      const header = container.querySelector<HTMLElement>(`thead th[data-sticky-index="${index}"]`);
      if (!header) continue;
      container.style.setProperty(`--dasar-table-sticky-left-${index}`, `${left}px`);
      left += header.getBoundingClientRect().width;
    }
    for (let index = columns.length - 1; index >= 0; index--) {
      if (columns[index].sticky !== 'right') continue;
      const header = container.querySelector<HTMLElement>(`thead th[data-sticky-index="${index}"]`);
      if (!header) continue;
      container.style.setProperty(`--dasar-table-sticky-right-${index}`, `${right}px`);
      right += header.getBoundingClientRect().width;
    }
  }

  @ViewChild('groupHeaderRow') set groupHeaderRow(row: ElementRef<HTMLTableRowElement> | undefined) {
    this.groupHeaderObserver?.disconnect();
    if (!row || typeof ResizeObserver === 'undefined') return;
    this.groupHeaderObserver = new ResizeObserver(() => {
      this.groupHeaderHeight.set(`${row.nativeElement.getBoundingClientRect().height}px`);
    });
    this.groupHeaderObserver.observe(row.nativeElement);
  }

  ngOnDestroy(): void {
    this.groupHeaderObserver?.disconnect();
    this.stickyColumnObserver?.disconnect();
    this.stickyColumnRender.destroy();
  }

  get leafColumns(): DasarTableColumn[] {
    // Only one group level is supported, so children of children are ignored
    return this.columns.flatMap((col) => col.children?.length ? col.children : [col]);
  }

  get hasGroups(): boolean {
    return this.columns.some((col) => !!col.children?.length);
  }

  isGroupStart(col: DasarTableColumn): boolean {
    return this.columns.some((group) => !!group.children?.length && group.children[0] === col);
  }

  onHeaderKeydown(event: Event, col: DasarTableColumn): void {
    if (!col.sortable) return;
    event.preventDefault();
    this.onSort(col.key);
  }

  get hasHeader(): boolean {
    return !!this.providedHeader;
  }
  get hasBody(): boolean {
    return !!this.providedBody;
  }
  get hasEmpty(): boolean {
    return !!this.providedEmpty;
  }
  get hasPagination(): boolean {
    return !!this.providedPagination;
  }
  get hasExpanded(): boolean {
    return !!this.providedExpanded;
  }

  getColHeaderClass(col: DasarTableColumn): ClassType {
    return col.headerClass || '';
  }
  isRowSelected(row: any, index: number): boolean {
    return this.rowSelected === null ? false : Boolean(this.rowSelected(row, index));
  }
  isNumericColumn(col: DasarTableColumn): boolean {
    return col.numeric === true;
  }
  isPrimaryColumn(col: DasarTableColumn): boolean {
    const columns = this.leafColumns;
    return col === (columns.find((column) => column.primary === true) ?? columns[0]);
  }
  columnAlign(col: DasarTableColumn): 'left' | 'center' | 'right' {
    return col.align ?? (col.numeric === true ? 'right' : 'left');
  }
  getColCellLabel(col: DasarTableColumn): string {
    return col.label ?? col.key;
  }
  getColHeaderStyle(col: DasarTableColumn): StyleType {
    return { ...(col.headerStyle as object) };
  }
  getColCellClass(col: DasarTableColumn, row: any, index: number): ClassType {
    const dynamicClass =
      typeof col.cellClass === 'function' ? col.cellClass(row, index) : col.cellClass;
    return dynamicClass || '';
  }
  getColCellStyle(col: DasarTableColumn, row: any, index: number): StyleType {
    const dynamicStyle =
      typeof col.cellStyle === 'function' ? col.cellStyle(row, index) : col.cellStyle;
    return { ...(dynamicStyle as object) };
  }
  getCellTemplate(columnName: string): TemplateRef<any> | null {
    const directive = this.cellTemplates?.find((t) => t.columnName === columnName);
    return directive ? directive.templateRef : null;
  }
  onSort(columnKey: string): void {
    if (this.sortKey === columnKey) {
      this.sortDirection =
        this.sortDirection === 'asc' ? 'desc' : this.sortDirection === 'desc' ? null : 'asc';
      if (this.sortDirection === null) this.sortKey = null;
    } else {
      this.sortKey = columnKey;
      this.sortDirection = 'asc';
    }
    this.onSortChange.emit({ column: columnKey, direction: this.sortDirection });
  }
  toggleExpand(row: any, index: number, event: MouseEvent): void {
    event.stopPropagation();
    const isExpanded = this.expandedRows.has(index);
    if (isExpanded) {
      this.expandedRows.delete(index);
    } else {
      this.expandedRows.add(index);
    }
    this.expandedRows = new Set(this.expandedRows);
    this.onRowExpandChange.emit({ row, index, expanded: !isExpanded });
  }
  isExpanded(index: number): boolean {
    return this.expandedRows.has(index);
  }
  rowClick(row: any, index: number, event: MouseEvent): void {
    this.onRowClick.emit({ row, index, event });
  }
  rowDblClick(row: any, index: number, event: MouseEvent): void {
    this.onRowDblClick.emit({ row, index, event });
  }
  rowContextMenu(row: any, index: number, event: MouseEvent): void {
    this.onRowContextMenu.emit({ row, index, event });
  }

  protected readonly parentStyle = followParentStyle(this, 'table', ['radius', 'size']);
}

export const DasarTableComponent = [
  DasarTablePaginationSlot,
  DasarTableCellDirective,
  DasarTableExpandedSlot,
  DasarTableHeaderSlot,
  DasarTableEmptySlot,
  DasarTableBodySlot,
  DasarTable,
] as const;
