import { getDocsContent } from '../../docs-content.generated';
import { DocsLayoutComponent, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';
import { DocNoteComponent } from '../../components/doc-note.component';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { TableCustomSizesExample } from './examples/custom-sizes/table-custom-sizes.example';
import { TableDynamicStyleExample } from './examples/dynamic-style/table-dynamic-style.example';
import { TableCellProfileExample } from './examples/cell-profile/table-cell-profile.example';
import { TableCellActionsExample } from './examples/cell-actions/table-cell-actions.example';
import { TableCustomBodyExample } from './examples/custom-body/table-custom-body.example';
import { TableInlineEditExample } from './examples/inline-edit/table-inline-edit.example';
import { TablePaginationExample } from './examples/pagination/table-pagination.example';
import { TableSortingExample } from './examples/sorting/table-sorting.example';
import { TableEllipsisExample } from './examples/ellipsis/table-ellipsis.example';
import { TableGroupedColumnsExample } from './examples/grouped-columns/table-grouped-columns.example';
import { TableMobileStatesExample } from './examples/mobile-states/table-mobile-states.example';
import { TableCellBadgeExample } from './examples/cell-badge/table-cell-badge.example';
import { TableExpandedExample } from './examples/expanded/table-expanded.example';
import { TableHeatmapExample } from './examples/heatmap/table-heatmap.example';
import { TableStatusExample } from './examples/status/table-status.example';
import { TableStickyExample } from './examples/sticky/table-sticky.example';
import { TableStickyColumnsExample } from './examples/sticky-columns/table-sticky-columns.example';
import { TableStickyLastExample } from './examples/sticky-last/table-sticky-last.example';
import { TableStackExample } from './examples/stack/table-stack.example';
import { TableMobileCardsExample } from './examples/mobile-cards/table-mobile-cards.example';
import { TableMobileCardsStaticExample } from './examples/mobile-cards-static/table-mobile-cards-static.example';
import { TableMobileCompactExample } from './examples/mobile-compact/table-mobile-compact.example';
import { TableMobileCompactStaticExample } from './examples/mobile-compact-static/table-mobile-compact-static.example';
import { TableNestedExample } from './examples/nested/table-nested.example';
import { TableEmptyExample } from './examples/empty/table-empty.example';
import { TableRadiusExample } from './examples/radius/table-radius.example';
import { TableRadiusThemeExample } from './examples/radius-theme/table-radius-theme.example';
import { TableAppearanceExample } from './examples/appearance/table-appearance.example';
import { TableVariantExample } from './examples/variant/table-variant.example';
import { TableFluidExample } from './examples/fluid/table-fluid.example';
import { TableFluidBorderlessExample } from './examples/fluid-borderless/table-fluid-borderless.example';

const profileHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/cell-profile/table-cell-profile.example.html');
const profileTs = getDocsContent('projects/documentation/src/app/pages/table/examples/cell-profile/table-cell-profile.example.ts');
const actionsHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/cell-actions/table-cell-actions.example.html');
const paginationHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/pagination/table-pagination.example.html');
const paginationTs = getDocsContent('projects/documentation/src/app/pages/table/examples/pagination/table-pagination.example.ts');
const sortingHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/sorting/table-sorting.example.html');
const sortingTs = getDocsContent('projects/documentation/src/app/pages/table/examples/sorting/table-sorting.example.ts');
const ellipsisHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/ellipsis/table-ellipsis.example.html');
const ellipsisTs = getDocsContent('projects/documentation/src/app/pages/table/examples/ellipsis/table-ellipsis.example.ts');
const groupedColumnsHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/grouped-columns/table-grouped-columns.example.html');
const groupedColumnsTs = getDocsContent('projects/documentation/src/app/pages/table/examples/grouped-columns/table-grouped-columns.example.ts');
const mobileStatesHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/mobile-states/table-mobile-states.example.html');
const mobileStatesTs = getDocsContent('projects/documentation/src/app/pages/table/examples/mobile-states/table-mobile-states.example.ts');
const customSizesHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/custom-sizes/table-custom-sizes.example.html');
const customSizesTs = getDocsContent('projects/documentation/src/app/pages/table/examples/custom-sizes/table-custom-sizes.example.ts');
const customBodyHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/custom-body/table-custom-body.example.html');
const customBodyTs = getDocsContent('projects/documentation/src/app/pages/table/examples/custom-body/table-custom-body.example.ts');
const badgeHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/cell-badge/table-cell-badge.example.html');
const badgeTs = getDocsContent('projects/documentation/src/app/pages/table/examples/cell-badge/table-cell-badge.example.ts');
const actionsTs = getDocsContent('projects/documentation/src/app/pages/table/examples/cell-actions/table-cell-actions.example.ts');
const expandedHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/expanded/table-expanded.example.html');
const expandedTs = getDocsContent('projects/documentation/src/app/pages/table/examples/expanded/table-expanded.example.ts');
const emptyHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/empty/table-empty.example.html');
const emptyTs = getDocsContent('projects/documentation/src/app/pages/table/examples/empty/table-empty.example.ts');
const heatmapHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/heatmap/table-heatmap.example.html');
const heatmapTs = getDocsContent('projects/documentation/src/app/pages/table/examples/heatmap/table-heatmap.example.ts');
const statusHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/status/table-status.example.html');
const statusTs = getDocsContent('projects/documentation/src/app/pages/table/examples/status/table-status.example.ts');
const stickyHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/sticky/table-sticky.example.html');
const stickyTs = getDocsContent('projects/documentation/src/app/pages/table/examples/sticky/table-sticky.example.ts');
const stickyColumnsHtml = `<dasar-table
  [data]="rows"
  [columns]="columns"
  [sticky-header]="true"
  max-height="320px"
  [tableStyle]="{ minWidth: '1100px' }"
></dasar-table>`;
const stickyColumnsTs = `import { Component } from '@angular/core';
import { DasarTableComponent, DasarTableColumn } from 'dasar-ui';

@Component({
  styles: [
    ':host { display: block; min-width: 0; width: 100%; max-width: 100%; box-sizing: border-box; }',
    'dasar-table { min-width: 0; max-width: 100%; box-sizing: border-box; }',
  ],
  imports: [DasarTableComponent],
  templateUrl: './table-sticky-columns.example.html',
  selector: 'app-table-sticky-columns',
  standalone: true,
})
export class TableStickyColumnsExample {
  protected columns: DasarTableColumn[] = [
    { key: 'id', label: 'Id', sticky: true },
    { key: 'name', label: 'Name', sticky: true },
    { key: 'region', label: 'Region' },
    { key: 'owner', label: 'Owner' },
    { key: 'status', label: 'Status' },
    { key: 'budget', label: 'Budget', numeric: true },
    { key: 'updated', label: 'Updated' },
    { key: 'notes', label: 'Notes' },
  ];
  protected rows = Array.from({ length: 14 }, (_, index) => ({
    id: index + 1,
    name: 'Project ' + (index + 1),
    region: ['North', 'South', 'East', 'West'][index % 4],
    owner: ['Avery', 'Morgan', 'Sam'][index % 3],
    status: index % 2 ? 'In review' : 'Active',
    budget: 12000 + index * 1500,
    updated: '2026-12-21',
    notes: 'Quarterly planning and delivery',
  }));
}`;

const stickyLastHtml = `<dasar-table
  [data]="rows"
  [columns]="columns"
  [sticky-header]="true"
  max-height="320px"
  [tableStyle]="{ minWidth: '1000px' }"
></dasar-table>`;
const stickyLastTs = `import { Component } from '@angular/core';
import { DasarTableComponent, DasarTableColumn } from 'dasar-ui';

@Component({
  styles: [
    ':host { display: block; min-width: 0; width: 100%; max-width: 100%; box-sizing: border-box; }',
    'dasar-table { min-width: 0; max-width: 100%; box-sizing: border-box; }',
  ],
  imports: [DasarTableComponent],
  templateUrl: './table-sticky-last.example.html',
  selector: 'app-table-sticky-last',
  standalone: true,
})
export class TableStickyLastExample {
  protected columns: DasarTableColumn[] = [
    { key: 'id', label: 'Id', sticky: true },
    { key: 'name', label: 'Name' },
    { key: 'region', label: 'Region' },
    { key: 'owner', label: 'Owner' },
    { key: 'status', label: 'Status' },
    { key: 'budget', label: 'Budget', numeric: true },
    { key: 'updated', label: 'Updated' },
    { key: 'notes', label: 'Notes' },
    { key: 'actions', label: 'Actions', sticky: 'right' },
  ];
  protected rows = Array.from({ length: 14 }, (_, index) => ({
    id: index + 1,
    name: 'Project ' + (index + 1),
    region: ['North', 'South', 'East', 'West'][index % 4],
    owner: ['Avery', 'Morgan', 'Sam'][index % 3],
    status: index % 2 ? 'In review' : 'Active',
    budget: 12000 + index * 1500,
    updated: '2026-12-21',
    notes: 'Quarterly planning and delivery',
    actions: 'Open',
  }));
}`;

const stackHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/stack/table-stack.example.html');
const stackTs = getDocsContent('projects/documentation/src/app/pages/table/examples/stack/table-stack.example.ts');
const mobileCardsHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/mobile-cards/table-mobile-cards.example.html');
const mobileCardsStaticHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/mobile-cards-static/table-mobile-cards-static.example.html');
const mobileCardsTs = getDocsContent('projects/documentation/src/app/pages/table/examples/mobile-cards/table-mobile-cards.example.ts');
const mobileCardsStaticTs = getDocsContent('projects/documentation/src/app/pages/table/examples/mobile-cards-static/table-mobile-cards-static.example.ts');
const mobileCompactHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/mobile-compact/table-mobile-compact.example.html');
const mobileCompactStaticHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/mobile-compact-static/table-mobile-compact-static.example.html');
const mobileCompactTs = getDocsContent('projects/documentation/src/app/pages/table/examples/mobile-compact/table-mobile-compact.example.ts');
const mobileCompactStaticTs = getDocsContent('projects/documentation/src/app/pages/table/examples/mobile-compact-static/table-mobile-compact-static.example.ts');
const dynamicStyleHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/dynamic-style/table-dynamic-style.example.html');
const dynamicStyleTs = getDocsContent('projects/documentation/src/app/pages/table/examples/dynamic-style/table-dynamic-style.example.ts');
const inlineEditHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/inline-edit/table-inline-edit.example.html');
const inlineEditTs = getDocsContent('projects/documentation/src/app/pages/table/examples/inline-edit/table-inline-edit.example.ts');
const nestedHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/nested/table-nested.example.html');
const nestedTs = getDocsContent('projects/documentation/src/app/pages/table/examples/nested/table-nested.example.ts');
const radiusHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/radius/table-radius.example.html');
const radiusTs = getDocsContent('projects/documentation/src/app/pages/table/examples/radius/table-radius.example.ts');
const radiusThemeHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/radius-theme/table-radius-theme.example.html');
const radiusThemeTs = getDocsContent('projects/documentation/src/app/pages/table/examples/radius-theme/table-radius-theme.example.ts');
const appearanceHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/appearance/table-appearance.example.html');
const appearanceTs = getDocsContent('projects/documentation/src/app/pages/table/examples/appearance/table-appearance.example.ts');
const variantHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/variant/table-variant.example.html');
const variantTs = getDocsContent('projects/documentation/src/app/pages/table/examples/variant/table-variant.example.ts');
const fluidHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/fluid/table-fluid.example.html');
const fluidTs = getDocsContent('projects/documentation/src/app/pages/table/examples/fluid/table-fluid.example.ts');
// prettier-ignore
const fluidBorderlessHtml = getDocsContent('projects/documentation/src/app/pages/table/examples/fluid-borderless/table-fluid-borderless.example.html');
// prettier-ignore
const fluidBorderlessTs = getDocsContent('projects/documentation/src/app/pages/table/examples/fluid-borderless/table-fluid-borderless.example.ts');

@Component({
  imports: [
    CommonModule,
    DocsLayoutComponent,
    DocExampleComponent,
    DocNoteComponent,
    TableFluidExample,
    TableFluidBorderlessExample,
    TableHeatmapExample,
    TableStatusExample,
    TableStickyExample,
    TableStickyColumnsExample,
    TableStickyLastExample,
    TableStackExample,
    TableMobileCardsExample,
    TableMobileCardsStaticExample,
    TableMobileCompactExample,
    TableMobileCompactStaticExample,
    TableDynamicStyleExample,
    TableInlineEditExample,
    TableNestedExample,
    TableCellBadgeExample,
    TableCellProfileExample,
    TableCellActionsExample,
    TableExpandedExample,
    TableEmptyExample,
    TablePaginationExample,
    TableSortingExample,
    TableEllipsisExample,
    TableGroupedColumnsExample,
    TableMobileStatesExample,
    TableCustomSizesExample,
    TableCustomBodyExample,
    TableRadiusExample,
    TableRadiusThemeExample,
    TableAppearanceExample,
    TableVariantExample,
  ],
  templateUrl: './table.page.html',
  selector: 'app-table-page',
  standalone: true,
})
export class TableDocPage {
  protected fluidHtml = fluidHtml;
  protected fluidTs = fluidTs;
  protected fluidBorderlessHtml = fluidBorderlessHtml;
  protected fluidBorderlessTs = fluidBorderlessTs;
  protected badgeHtml = badgeHtml;
  protected badgeTs = badgeTs;
  protected profileHtml = profileHtml;
  protected profileTs = profileTs;
  protected actionsHtml = actionsHtml;
  protected actionsTs = actionsTs;
  protected expandedHtml = expandedHtml;
  protected expandedTs = expandedTs;
  protected emptyHtml = emptyHtml;
  protected emptyTs = emptyTs;
  protected paginationHtml = paginationHtml;
  protected paginationTs = paginationTs;
  protected sortingHtml = sortingHtml;
  protected sortingTs = sortingTs;
  protected ellipsisHtml = ellipsisHtml;
  protected ellipsisTs = ellipsisTs;
  protected groupedColumnsHtml = groupedColumnsHtml;
  protected groupedColumnsTs = groupedColumnsTs;
  protected mobileStatesHtml = mobileStatesHtml;
  protected mobileStatesTs = mobileStatesTs;
  protected customSizesHtml = customSizesHtml;
  protected customSizesTs = customSizesTs;
  protected customBodyHtml = customBodyHtml;
  protected customBodyTs = customBodyTs;
  protected heatmapHtml = heatmapHtml;
  protected heatmapTs = heatmapTs;
  protected statusHtml = statusHtml;
  protected statusTs = statusTs;
  protected stickyHtml = stickyHtml;
  protected stickyTs = stickyTs;
  protected stickyColumnsHtml = stickyColumnsHtml;
  protected stickyColumnsTs = stickyColumnsTs;
  protected stickyLastHtml = stickyLastHtml;
  protected stickyLastTs = stickyLastTs;
  protected stackHtml = stackHtml;
  protected stackTs = stackTs;
  protected mobileCardsHtml = mobileCardsHtml;
  protected mobileCardsStaticHtml = mobileCardsStaticHtml;
  protected mobileCardsTs = mobileCardsTs;
  protected mobileCardsStaticTs = mobileCardsStaticTs;
  protected mobileCompactHtml = mobileCompactHtml;
  protected mobileCompactStaticHtml = mobileCompactStaticHtml;
  protected mobileCompactTs = mobileCompactTs;
  protected mobileCompactStaticTs = mobileCompactStaticTs;
  protected dynamicStyleHtml = dynamicStyleHtml;
  protected dynamicStyleTs = dynamicStyleTs;
  protected inlineEditHtml = inlineEditHtml;
  protected inlineEditTs = inlineEditTs;
  protected nestedHtml = nestedHtml;
  protected nestedTs = nestedTs;
  protected radiusHtml = radiusHtml;
  protected radiusTs = radiusTs;
  protected radiusThemeHtml = radiusThemeHtml;
  protected radiusThemeTs = radiusThemeTs;
  protected appearanceHtml = appearanceHtml;
  protected appearanceTs = appearanceTs;
  protected variantHtml = variantHtml;
  protected variantTs = variantTs;

  protected readonly apiProps: DocApiProperty[] = [
    {
      name: 'sticky-header',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Keeps column headers visible while scrolling vertically',
    },
    {
      name: 'max-height',
      type: 'string | null',
      defaultValue: 'null',
      description: 'Limits the scroll area height, for example 320px',
    },
    {
      name: 'seamless',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Removes row dividers and applies tabular numbers',
    },
    {
      name: 'responsive',
      type: '\'scroll\' | \'stack\' | \'cards\' | \'compact\'',
      defaultValue: '\'scroll\'',
      description: 'Uses scroll or stack below 768 px, with cards and compact when the table is narrower than 768 px (table width, not window width), compact requires expandable',
    },
    {
      name: 'theme token: mobileCardBackground',
      type: 'string',
      defaultValue: 'var(--dasar-theme-bg-surface-color)',
      description: 'Set through tokens.light.table or tokens.dark.table, writes --dasar-table-mobile-card-background',
    },
    {
      name: 'theme token: mobileCardBorder',
      type: 'string',
      defaultValue: 'var(--dasar-theme-border-subtle-color)',
      description: 'Set through tokens.light.table or tokens.dark.table, writes --dasar-table-mobile-card-border',
    },
    {
      name: 'theme token: mobileCardRadius',
      type: 'string',
      defaultValue: 'var(--dasar-radius-md)',
      description: 'Set through tokens.light.table or tokens.dark.table, writes --dasar-table-mobile-card-radius',
    },
    {
      name: 'theme token: mobileCardGap',
      type: 'string',
      defaultValue: 'var(--dasar-space-3)',
      description: 'Set through tokens.light.table or tokens.dark.table, writes --dasar-table-mobile-card-gap',
    },
    {
      name: 'row-selected',
      type: '((row: any, index: number) => boolean) | null',
      defaultValue: 'null',
      description: 'Marks rows when the supplied function returns true',
    },
    {
      name: 'data',
      type: 'any[]',
      defaultValue: '[]',
      description: 'Array of data objects to render.',
    },
    {
      name: 'columns',
      type: 'DasarTableColumn[]',
      defaultValue: '[]',
      description: 'Configuration array for table columns, with numeric: true for right alignment and tabular numbers and primary: true for the mobile row title',
    },
    {
      name: 'columns[].sticky',
      type: 'boolean | \'left\' | \'right\'',
      defaultValue: 'false',
      description: 'Pins a column on the left with true or left, or on the right with right. Multiple pinned columns stack in column order on each side. No column is pinned by default',
    },
    {
      name: 'columns[].primary',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Marks the column used as the row title in the mobile layouts. When no column sets it the first column is used',
    },
    {
      name: 'appearance',
      type: "'outline' | 'filled' | 'elevated' | 'borderless'",
      defaultValue: "'outline'",
      description: 'Visual style of the table container.',
    },
    {
      name: 'variant',
      type: "'primary' | 'subtle'",
      defaultValue: "'primary'",
      description: 'Header surface. primary uses the primary colour with inverse text, subtle is the neutral surface',
    },
    {
      name: 'theme tokens: headerPrimaryBackground, headerPrimaryColor, headerPrimaryBorder',
      type: 'string',
      defaultValue: '-',
      description: 'Set through tokens.light.table to restyle the primary header. Each key writes one CSS variable such as --dasar-table-header-primary-background',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description: 'Typographic scale of the table contents.',
    },
    {
      name: 'radius',
      type: "'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full'",
      defaultValue: "'md'",
      description:
        'Corner radius of the table container. Default via components.table.radius. Borderless appearance always stays square.',
    },
    {
      name: 'spacing',
      type: "'compact' | 'normal' | 'relaxed'",
      defaultValue: "'normal'",
      description: 'Controls the cell padding.',
    },
    {
      name: 'expandable',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Enables row expansion and renders the expand chevron column.',
    },
    {
      name: 'striped',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Applies alternating background colors to rows.',
    },
    {
      name: 'hoverable',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Applies hover effects to rows.',
    },
    {
      name: 'loading',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Displays the loading state overlay.',
    },
    {
      name: 'fluid',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Forces the table to 100% width.',
    },
    {
      name: 'sortKey',
      type: 'string | null',
      defaultValue: 'null',
      description: 'The currently active sorting column key.',
    },
    {
      name: 'sortDirection',
      type: "'asc' | 'desc' | null",
      defaultValue: 'null',
      description: 'The current sorting direction.',
    },
    {
      name: '(onSortChange)',
      type: 'EventEmitter<DasarTableSortEvent>',
      defaultValue: '-',
      description: 'Emitted when a sortable column header is clicked.',
    },
    {
      name: '(onRowClick) / (onRowDblClick)',
      type: 'EventEmitter<any>',
      defaultValue: '-',
      description: 'Mouse events on table rows.',
    },
    {
      name: '[cell-slot]="key"',
      type: 'TemplateRef',
      defaultValue: '-',
      description:
        'Overrides rendering for a specific column. Provides let-val, let-row, and let-index.',
    },
    {
      name: '[expanded-slot]',
      type: 'TemplateRef',
      defaultValue: '-',
      description: 'Template rendered inside an expanded row. Provides let-row and let-index.',
    },
    {
      name: '[empty-slot]',
      type: 'Content Slot',
      defaultValue: '-',
      description: 'Completely replaces the default empty state UI.',
    },
    {
      name: '[pagination-slot]',
      type: 'Content Slot',
      defaultValue: '-',
      description: 'Injects pagination controls at the bottom of the table.',
    },
    {
      name: '[header-slot] / [body-slot]',
      type: 'Content Slot',
      defaultValue: '-',
      description: 'Completely replaces the thead or tbody elements for ultimate control.',
    },
  ];
}
