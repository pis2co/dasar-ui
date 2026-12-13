import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DASAR_THEME_PROVIDER } from '../dasar-theme-provider/dasar-theme-provider';
import { DasarSummaryCardComponent } from './dasar-summary-card';

@Component({
  selector: 'test-summary-card-loading-host',
  standalone: true,
  imports: [DasarSummaryCardComponent],
  template: `<dasar-summary-card title="Rating Aktual" subtitle="Nilai terakhir" value="AA" [loading]="loading()" />`,
})
class SummaryCardLoadingHost {
  loading = signal(true);
}

@Component({
  selector: 'test-summary-card-theme-host',
  standalone: true,
  imports: [DasarSummaryCardComponent],
  template: `<dasar-summary-card />`,
})
class SummaryCardThemeHost {}

@Component({
  selector: 'test-summary-card-explicit-loading-host',
  standalone: true,
  imports: [DasarSummaryCardComponent],
  template: `<dasar-summary-card [loading]="false" />`,
})
class SummaryCardExplicitLoadingHost {}

describe('DasarSummaryCard loading', () => {
  let fixture: ComponentFixture<SummaryCardLoadingHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SummaryCardLoadingHost],
    }).compileComponents();

    fixture = TestBed.createComponent(SummaryCardLoadingHost);
    await fixture.whenStable();
  });

  it('shows the skeleton while loading', () => {
    expect(fixture.nativeElement.querySelectorAll('dasar-skeleton').length).toBe(1);
  });

  it('hides the card while loading', () => {
    expect(fixture.nativeElement.querySelector('dasar-card')).toBeNull();
    expect(fixture.nativeElement.querySelector('.dasar-summary-card')).toBeNull();
  });

  it('sets busy on the host while loading', () => {
    const host = fixture.nativeElement.querySelector('dasar-summary-card') as HTMLElement;

    expect(host.getAttribute('aria-busy')).toBe('true');
  });

  it('removes the busy attribute when loaded', async () => {
    fixture.componentInstance.loading.set(false);
    await fixture.whenStable();

    const host = fixture.nativeElement.querySelector('dasar-summary-card') as HTMLElement;

    expect(host.getAttribute('aria-busy')).toBeNull();
  });

  it('renders the card when loaded', async () => {
    fixture.componentInstance.loading.set(false);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelectorAll('dasar-card .dasar-summary-card').length).toBe(1);
    expect(fixture.nativeElement.querySelector('dasar-skeleton')).toBeNull();
  });

  it('keeps the card height in the skeleton', () => {
    const skeleton = fixture.nativeElement.querySelector('.dasar-skeleton-item') as HTMLElement;

    // unverified: depends on the style engine keeping custom properties
    expect(skeleton.getAttribute('style')).toContain('--dasar-summary-card-min-height');
  });
});

describe('DasarSummaryCard theme defaults', () => {
  it('reads title, subtitle, value and accent from the component config', async () => {
    await TestBed.configureTestingModule({
      imports: [SummaryCardThemeHost],
      providers: [
        {
          provide: DASAR_THEME_PROVIDER,
          useValue: {
            componentConfig: {
              summaryCard: {
                title: 'Preset',
                subtitle: 'Sub',
                value: 5,
                iconName: 'info',
                accent: '#123456',
              },
            },
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(SummaryCardThemeHost);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.dasar-summary-card-title')?.textContent?.trim()).toBe('Preset');
    expect(fixture.nativeElement.querySelector('.dasar-summary-card-subtitle')?.textContent?.trim()).toBe('Sub');
    expect(fixture.nativeElement.querySelector('.dasar-summary-card-value')?.textContent?.trim()).toBe('5');

    const accent = fixture.nativeElement.querySelector('.dasar-summary-card-accent') as HTMLElement;

    expect(accent.style.getPropertyValue('--dasar-summary-card-accent-color')).toBe('#123456');
  });

  it('reads the loading default from the component config', async () => {
    await TestBed.configureTestingModule({
      imports: [SummaryCardThemeHost],
      providers: [
        {
          provide: DASAR_THEME_PROVIDER,
          useValue: {
            componentConfig: { summaryCard: { loading: true } },
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(SummaryCardThemeHost);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelectorAll('dasar-skeleton').length).toBe(1);
  });

  it('uses an explicit loading input before the component config', async () => {
    await TestBed.configureTestingModule({
      imports: [SummaryCardExplicitLoadingHost],
      providers: [
        {
          provide: DASAR_THEME_PROVIDER,
          useValue: {
            componentConfig: { summaryCard: { loading: true } },
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(SummaryCardExplicitLoadingHost);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelectorAll('dasar-card').length).toBe(1);
  });
});
