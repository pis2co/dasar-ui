import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarSummaryCardComponent } from './dasar-summary-card';

const rootOf = (fixture: ComponentFixture<unknown>) =>
  fixture.nativeElement.querySelector('.dasar-summary-card') as HTMLElement;
const valueOf = (fixture: ComponentFixture<unknown>) =>
  fixture.nativeElement.querySelector('.dasar-summary-card-value') as HTMLElement;
const queryText = (fixture: ComponentFixture<unknown>, selector: string) =>
  (fixture.nativeElement.querySelector(selector) as HTMLElement | null)?.textContent?.trim();

@Component({
  selector: 'test-summary-card-host',
  standalone: true,
  imports: [DasarSummaryCardComponent],
  template: `<dasar-summary-card
    [title]="title()"
    [subtitle]="subtitle()"
    [value]="value()"
    [icon-name]="iconName()"
    [accent]="accent()"
  />`,
})
class SummaryCardHost {
  title = signal('Rating Aktual');
  subtitle = signal('Nilai terakhir');
  value = signal<string | number | null | undefined>('AA');
  iconName = signal('info-circle');
  accent = signal<string | null>(null);
}

@Component({
  selector: 'test-summary-card-class-host',
  standalone: true,
  imports: [DasarSummaryCardComponent],
  template: `<dasar-summary-card title="T" subtitle="S" value="1" container-class="extra-class" [container-style]="{ minHeight: '120px' }" />`,
})
class SummaryCardClassHost {}

describe('DasarSummaryCard', () => {
  let fixture: ComponentFixture<SummaryCardHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SummaryCardHost],
    }).compileComponents();

    fixture = TestBed.createComponent(SummaryCardHost);
    await fixture.whenStable();
  });

  it('creates', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders the title', () => {
    expect(queryText(fixture, '.dasar-summary-card-title')).toBe('Rating Aktual');
  });

  it('renders the subtitle', () => {
    expect(queryText(fixture, '.dasar-summary-card-subtitle')).toBe('Nilai terakhir');
  });

  it('renders the value', () => {
    expect(valueOf(fixture).textContent?.trim()).toBe('AA');
  });

  it('shows a dash for null', async () => {
    fixture.componentInstance.value.set(null);
    await fixture.whenStable();

    expect(valueOf(fixture).textContent?.trim()).toBe('-');
  });

  it('shows a dash for undefined', async () => {
    fixture.componentInstance.value.set(undefined);
    await fixture.whenStable();

    expect(valueOf(fixture).textContent?.trim()).toBe('-');
  });

  it('shows a dash for an empty string', async () => {
    fixture.componentInstance.value.set('');
    await fixture.whenStable();

    expect(valueOf(fixture).textContent?.trim()).toBe('-');
  });

  it('shows zero as zero', async () => {
    fixture.componentInstance.value.set(0);
    await fixture.whenStable();

    expect(valueOf(fixture).textContent?.trim()).toBe('0');
  });

  it('shows a number as text', async () => {
    fixture.componentInstance.value.set(36);
    await fixture.whenStable();

    expect(valueOf(fixture).textContent?.trim()).toBe('36');
  });

  it('wraps the card', () => {
    expect(fixture.nativeElement.querySelectorAll('dasar-card .dasar-summary-card').length).toBe(1);
  });

  it('has no inline accent by default', () => {
    const accent = fixture.nativeElement.querySelector('.dasar-summary-card-accent') as HTMLElement;

    expect(accent.style.getPropertyValue('--dasar-summary-card-accent-color')).toBe('');
  });

  it('overrides the accent', async () => {
    fixture.componentInstance.accent.set('#d92d20');
    await fixture.whenStable();

    const accent = fixture.nativeElement.querySelector('.dasar-summary-card-accent') as HTMLElement;

    expect(accent.style.getPropertyValue('--dasar-summary-card-accent-color')).toBe('#d92d20');
  });

  it('hides the icon from assistive technology', () => {
    const icon = fixture.nativeElement.querySelector('dasar-icon.dasar-summary-card-icon') as HTMLElement | null;

    expect(icon).not.toBeNull();
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
  });

  it('has no icon without a name', async () => {
    fixture.componentInstance.iconName.set('');
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('dasar-icon.dasar-summary-card-icon')).toBeNull();
  });

  it('has group semantics', () => {
    expect(rootOf(fixture).getAttribute('role')).toBe('group');
    expect(rootOf(fixture).getAttribute('aria-label')).toBe('Rating Aktual Nilai terakhir');
  });

  it('has no aria label without text', async () => {
    fixture.componentInstance.title.set('');
    await fixture.whenStable();
    fixture.componentInstance.subtitle.set('');
    await fixture.whenStable();

    expect(rootOf(fixture).getAttribute('aria-label')).toBeNull();
  });
});

describe('DasarSummaryCard container overrides', () => {
  let fixture: ComponentFixture<SummaryCardClassHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SummaryCardClassHost],
    }).compileComponents();

    fixture = TestBed.createComponent(SummaryCardClassHost);
    await fixture.whenStable();
  });

  it('applies the container class', () => {
    expect(rootOf(fixture).classList).toContain('extra-class');
  });

  it('applies the container style', () => {
    // unverified: depends on the style engine keeping the value
    expect(rootOf(fixture).style.minHeight).toBe('120px');
  });
});
