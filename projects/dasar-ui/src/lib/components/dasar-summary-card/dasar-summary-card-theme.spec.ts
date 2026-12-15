import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarComponentConfig, DasarThemeConfig } from '../../models/theme.model';
import { summaryCardMap } from '../../services/theme.service';
import { DasarThemeProviderComponent } from '../dasar-theme-provider/dasar-theme-provider';
import { DasarSummaryCardComponent } from './dasar-summary-card';

@Component({
  selector: 'test-summary-card-tokens-host',
  standalone: true,
  imports: [DasarThemeProviderComponent, DasarSummaryCardComponent],
  template: `<dasar-theme-provider mode="light" [tokenConfig]="tokens()">
    <dasar-summary-card />
  </dasar-theme-provider>`,
})
class SummaryCardTokensHost {
  tokens = signal<DasarThemeConfig['tokens']>({});
}

@Component({
  selector: 'test-summary-card-presentation-host',
  standalone: true,
  imports: [DasarSummaryCardComponent],
  template: `<dasar-summary-card
    container-class="summary-card-custom"
    appearance="elevated"
    radius="lg"
  />`,
})
class SummaryCardPresentationHost {}

@Component({
  selector: 'test-summary-card-config-host',
  standalone: true,
  imports: [DasarThemeProviderComponent, DasarSummaryCardComponent],
  template: `<dasar-theme-provider [componentConfig]="config">
    <dasar-summary-card />
  </dasar-theme-provider>`,
})
class SummaryCardConfigHost {
  config: DasarComponentConfig = {
    summaryCard: { appearance: 'borderless', radius: 'lg' },
  };
}

const cardOf = (fixture: ComponentFixture<unknown>) =>
  fixture.nativeElement.querySelector('dasar-summary-card dasar-card .dasar-card-container') as HTMLElement;

describe('DasarSummaryCard token map', () => {
  it('has exactly the 15 summary card token keys', () => {
    expect(Object.keys(summaryCardMap).sort()).toEqual([
      'minHeight', 'gap', 'accentColumn', 'accentWidth', 'accentOffset',
      'accentRadius', 'accentColor', 'labelGap', 'labelOffset',
      'titleFontSize', 'subtitleFontSize', 'iconColor', 'iconColorDark',
      'valueColor', 'valueFontSize',
    ].sort());
  });

  it('uses the summary card variable prefix for every token', () => {
    for (const variable of Object.values(summaryCardMap)) {
      expect(variable.startsWith('--dasar-summary-card-')).toBe(true);
    }
  });

  it('maps minimum height and dark icon color to their exact variables', () => {
    expect(summaryCardMap.minHeight).toBe('--dasar-summary-card-min-height');
    expect(summaryCardMap.iconColorDark).toBe('--dasar-summary-card-icon-color-dark');
  });
});

describe('DasarSummaryCard theme tokens', () => {
  // unverified: provider token injection requires the deferred component test run
  it('renders with minimum height tokens and writes the variable on the provider host', async () => {
    await TestBed.configureTestingModule({
      imports: [SummaryCardTokensHost],
    }).compileComponents();

    const fixture = TestBed.createComponent(SummaryCardTokensHost);
    await fixture.whenStable();
    fixture.componentInstance.tokens.set({
      light: { summaryCard: { minHeight: '140px' } },
    });
    await fixture.whenStable();

    const host = fixture.nativeElement.querySelector('dasar-theme-provider') as HTMLElement;

    expect(fixture.nativeElement.querySelector('.dasar-summary-card')).toBeTruthy();
    expect(host.style.getPropertyValue('--dasar-summary-card-min-height')).toBe('140px');
  });
});

describe('DasarSummaryCard presentation inputs', () => {
  let fixture: ComponentFixture<SummaryCardPresentationHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SummaryCardPresentationHost],
    }).compileComponents();

    fixture = TestBed.createComponent(SummaryCardPresentationHost);
    await fixture.whenStable();
  });

  it('applies container-class to the summary card element', () => {
    const container = fixture.nativeElement.querySelector('.dasar-summary-card') as HTMLElement;

    expect(container.classList).toContain('summary-card-custom');
  });

  // unverified: wrapped card classes require the deferred component test run
  it('passes elevated appearance and large radius to the wrapped card', () => {
    expect(cardOf(fixture).classList).toContain('appearance-elevated');
    expect(cardOf(fixture).classList).toContain('radius-lg');
  });
});

describe('DasarSummaryCard theme defaults', () => {
  // unverified: provider config initialization requires the deferred component test run
  it('reads borderless appearance and large radius from provider componentConfig', async () => {
    await TestBed.configureTestingModule({
      imports: [SummaryCardConfigHost],
    }).compileComponents();

    const fixture = TestBed.createComponent(SummaryCardConfigHost);
    await fixture.whenStable();

    expect(cardOf(fixture).classList).toContain('appearance-borderless');
    expect(cardOf(fixture).classList).toContain('radius-lg');
  });
});
