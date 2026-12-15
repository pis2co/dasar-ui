import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  DASAR_THEME_PROVIDER,
  DasarThemeProviderComponent,
} from '../dasar-theme-provider/dasar-theme-provider';
import { tableMap } from '../../services/theme.service';
import { DasarTable } from './dasar-table';

@Component({
  selector: 'test-table-theme-wiring-host',
  standalone: true,
  imports: [DasarTable],
  template: `<dasar-table [data]="[]" [columns]="[]"></dasar-table>`,
})
class TableThemeWiringHost {}

const containerOf = (fixture: ComponentFixture<unknown>) =>
  fixture.nativeElement.querySelector('.dasar-table-container') as HTMLElement | null;

describe('dasar-table theme wiring', () => {
  const tokens = [
    ['headerBorder', '--dasar-table-header-border'],
    ['rowSelectedBackground', '--dasar-table-row-selected-background'],
    ['rowSelectedIndicatorColor', '--dasar-table-row-selected-indicator-color'],
    ['rowSelectedIndicatorWidth', '--dasar-table-row-selected-indicator-width'],
    ['expandedBackground', '--dasar-table-expanded-background'],
    ['expandedConnectorColor', '--dasar-table-expanded-connector-color'],
    ['expandedConnectorWidth', '--dasar-table-expanded-connector-width'],
    ['stickyBackground', '--dasar-table-sticky-background'],
    ['stickyColumnShadow', '--dasar-table-sticky-column-shadow'],
    ['stickyHeaderShadow', '--dasar-table-sticky-header-shadow'],
    ['touchTarget', '--dasar-table-touch-target'],
  ];

  for (const [key, variable] of tokens) {
    it(`maps ${key} to ${variable}`, () => {
      TestBed.configureTestingModule({});

      expect(tableMap[key]).toBe(variable);
    });
  }

  it('reads table container defaults from the component config', async () => {
    await TestBed.configureTestingModule({
      imports: [TableThemeWiringHost],
      providers: [
        {
          provide: DASAR_THEME_PROVIDER,
          useValue: {
            componentConfig: {
              table: {
                stickyHeader: true,
                stickyFirstColumn: true,
                seamless: true,
                responsive: 'stack',
                maxHeight: '200px',
              },
            },
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(TableThemeWiringHost);
    await fixture.whenStable();

    for (const className of [
      'sticky-header',
      'sticky-first-column',
      'seamless',
      'responsive-stack',
      'has-max-height',
    ]) {
      expect(containerOf(fixture)?.classList).toContain(className);
    }
  });

  it('injects rowSelectedBackground on the provider wrapper', async () => {
    await TestBed.configureTestingModule({
      imports: [DasarThemeProviderComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(DasarThemeProviderComponent);
    fixture.componentRef.setInput('tokenConfig', {
      light: { table: { rowSelectedBackground: '#eef' } },
    });
    await fixture.whenStable();

    const wrapper = fixture.nativeElement as HTMLElement;
    expect(wrapper.style.getPropertyValue('--dasar-table-row-selected-background')).toBe('#eef');
  });
});
