import { Component, Provider, Type, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DASAR_THEME_PROVIDER } from '../dasar-theme-provider/dasar-theme-provider';
import { DasarBreakpoint, DasarBreakpointComponent } from './dasar-breakpoint';
import { DasarBreakpointService, DasarBreakpointState } from '../../services/breakpoint.service';
import { DasarThemeService } from '../../services/theme.service';

@Component({
  selector: 'test-breakpoint-host',
  standalone: true,
  imports: [DasarBreakpointComponent],
  template: `<dasar-breakpoint
    [hidden-at]="hidden()"
    [show-at]="show()"
    (onMediaUpdate)="media.set([...media(), $event])"
    (onShow)="shown.set([...shown(), $event])"
    (onHidden)="concealed.set([...concealed(), $event])"
    ><span class="bp-content">Content</span></dasar-breakpoint
  >`,
})
class BreakpointHost {
  hidden = signal<any>(null);
  show = signal<any>(null);
  media = signal<DasarBreakpointState[]>([]);
  shown = signal<DasarBreakpointState[]>([]);
  concealed = signal<DasarBreakpointState[]>([]);
}

@Component({
  selector: 'test-breakpoint-theme-host',
  standalone: true,
  imports: [DasarBreakpointComponent],
  template: `<dasar-breakpoint><span class="bp-content">Content</span></dasar-breakpoint>`,
})
class BreakpointThemeHost {}

@Component({
  selector: 'test-breakpoint-app-class-host',
  standalone: true,
  imports: [DasarBreakpointComponent],
  template: `<dasar-breakpoint class="app-owned"
    ><span class="bp-content">Content</span></dasar-breakpoint
  >`,
})
class BreakpointAppClassHost {}

// Specs can share one window, so put its size back after each test
const originalViewport = (['innerWidth', 'innerHeight'] as const).map(
  (key) => [key, window[key]] as const,
);
const restoreViewport = (): void => {
  for (const [key, value] of originalViewport) {
    Object.defineProperty(window, key, { configurable: true, value });
  }
};
afterEach(restoreViewport);
afterAll(restoreViewport);

const setWidth = (value: number) => {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value });
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 });
};

const resizeTo = async (fixture: ComponentFixture<unknown>, width: number) => {
  setWidth(width);
  window.dispatchEvent(new Event('resize'));
  await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
  fixture.detectChanges();
  await fixture.whenStable();
};

const hasContent = (fixture: ComponentFixture<unknown>) =>
  fixture.nativeElement.querySelector('.bp-content') !== null;

const hostElement = (fixture: ComponentFixture<unknown>): HTMLElement =>
  fixture.nativeElement.querySelector('dasar-breakpoint');

const createHost = async <T>(type: Type<T>, providers: Provider[] = []) => {
  await TestBed.configureTestingModule({ imports: [type], providers }).compileComponents();
  const fixture = TestBed.createComponent(type);
  await fixture.whenStable();
  return fixture;
};

const createBreakpoint = async (providers: Provider[] = []) => {
  await TestBed.configureTestingModule({ providers }).compileComponents();
  const fixture = TestBed.createComponent(DasarBreakpoint);
  await fixture.whenStable();
  return fixture;
};

const breakpointElement = (fixture: ComponentFixture<DasarBreakpoint>): HTMLElement =>
  fixture.nativeElement;

describe('DasarBreakpoint', () => {
  let fixture: ComponentFixture<BreakpointHost>;

  beforeEach(async () => {
    setWidth(900);
    await TestBed.configureTestingModule({
      imports: [BreakpointHost],
    }).compileComponents();

    fixture = TestBed.createComponent(BreakpointHost);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows content when neither input is set', () => {
    expect(hasContent(fixture)).toBe(true);
  });

  it('hides content matching hidden-at and shows it again on resize', async () => {
    fixture.componentInstance.hidden.set('sm');
    fixture.detectChanges();
    await fixture.whenStable();
    await resizeTo(fixture, 700);
    expect(hasContent(fixture)).toBe(false);
    await resizeTo(fixture, 900);
    expect(hasContent(fixture)).toBe(true);
    expect(fixture.componentInstance.shown().length).toBe(1);
  });

  it('restricts content to show-at list', async () => {
    fixture.componentInstance.show.set(['lg', 'xl']);
    fixture.detectChanges();
    await fixture.whenStable();
    await resizeTo(fixture, 700);
    expect(hasContent(fixture)).toBe(false);
    await resizeTo(fixture, 1100);
    expect(hasContent(fixture)).toBe(true);
  });

  it('normalizes a comma string', async () => {
    fixture.componentInstance.hidden.set('sm, md');
    fixture.detectChanges();
    await fixture.whenStable();
    await resizeTo(fixture, 700);
    expect(hasContent(fixture)).toBe(false);
    await resizeTo(fixture, 1100);
    expect(hasContent(fixture)).toBe(true);
  });

  it('prefers show-at when both inputs are set', async () => {
    fixture.componentInstance.hidden.set('lg');
    fixture.componentInstance.show.set('lg');
    fixture.detectChanges();
    await fixture.whenStable();
    await resizeTo(fixture, 1100);
    expect(hasContent(fixture)).toBe(true);
    await resizeTo(fixture, 700);
    expect(hasContent(fixture)).toBe(false);
  });

  it('emits onMediaUpdate on breakpoint change only', async () => {
    fixture.componentInstance.media.set([]);
    await resizeTo(fixture, 700);
    const afterFirst = fixture.componentInstance.media().length;
    await resizeTo(fixture, 710);
    expect(fixture.componentInstance.media().length).toBe(afterFirst);
    await resizeTo(fixture, 1100);
    expect(fixture.componentInstance.media().length).toBe(afterFirst + 1);
    expect(fixture.componentInstance.media().at(-1)?.name).toBe('lg');
  });

  it('emits onHidden on the visible to hidden transition only', async () => {
    fixture.componentInstance.hidden.set('md');
    fixture.componentInstance.concealed.set([]);
    fixture.detectChanges();
    await fixture.whenStable();
    await resizeTo(fixture, 900);
    expect(fixture.componentInstance.concealed().length).toBe(1);
    await resizeTo(fixture, 950);
    expect(fixture.componentInstance.concealed().length).toBe(1);
  });
});

describe('DasarBreakpoint theme defaults', () => {
  it('reads hiddenAt from the component config', async () => {
    setWidth(600);
    await TestBed.configureTestingModule({
      imports: [BreakpointThemeHost],
      providers: [
        {
          provide: DASAR_THEME_PROVIDER,
          useValue: { componentConfig: { breakpoint: { hiddenAt: ['xs', 'sm'] } } },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(BreakpointThemeHost);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.bp-content')).toBeNull();
    const service = TestBed.inject(DasarBreakpointService);
    expect(service.name()).toBe('xs');
  });
});

describe('DasarBreakpoint existing host behaviour', () => {
  it('keeps the dasar-breakpoint and current breakpoint name host classes', async () => {
    setWidth(900);
    const fixture = await createHost(BreakpointHost);
    const element = hostElement(fixture);
    expect(element.classList).toContain('dasar-breakpoint');
    expect(element.classList).toContain('md');
    await resizeTo(fixture, 1100);
    expect(element.classList).toContain('lg');
    expect(element.classList).not.toContain('md');
  });

  it('marks the host hidden when hidden-at matches the current breakpoint', async () => {
    setWidth(700);
    const fixture = await createHost(BreakpointHost);
    fixture.componentInstance.hidden.set('sm');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(hostElement(fixture).hasAttribute('hidden')).toBe(true);
    expect(hasContent(fixture)).toBe(false);
  });

  it('keeps a class the app writes on the host', async () => {
    setWidth(900);
    const fixture = await createHost(BreakpointAppClassHost);
    expect(hostElement(fixture).classList).toContain('app-owned');
  });
});

describe('DasarBreakpoint breakpoint-class', () => {
  it('applies breakpoint-class to the host', async () => {
    setWidth(900);
    const fixture = await createBreakpoint();
    fixture.componentRef.setInput('breakpoint-class', 'app-one app-two');
    fixture.detectChanges();
    const element = breakpointElement(fixture);
    expect(element.classList).toContain('app-one');
    expect(element.classList).toContain('app-two');
  });

  it('updates the host classes when breakpoint-class changes', async () => {
    setWidth(900);
    const fixture = await createBreakpoint();
    fixture.componentRef.setInput('breakpoint-class', 'app-one');
    fixture.detectChanges();
    const element = breakpointElement(fixture);
    expect(element.classList).toContain('app-one');
    fixture.componentRef.setInput('breakpoint-class', 'app-two');
    fixture.detectChanges();
    expect(element.classList).toContain('app-two');
    expect(element.classList).not.toContain('app-one');
    expect(element.classList).toContain('dasar-breakpoint');
  });

  it('reads breakpointClass from the component config', async () => {
    setWidth(900);
    const fixture = await createBreakpoint([
      {
        provide: DASAR_THEME_PROVIDER,
        useValue: {
          componentConfig: { breakpoint: { breakpointClass: 'from-provider-config' } },
        } as any,
      },
    ]);
    expect(breakpointElement(fixture).classList).toContain('from-provider-config');
  });

  it('reads breakpointClass from the theme service components', async () => {
    setWidth(900);
    await TestBed.configureTestingModule({
      providers: [DasarThemeService],
    }).compileComponents();
    TestBed.inject(DasarThemeService).setGlobalTheme({
      mode: 'light',
      components: { breakpoint: { breakpointClass: 'from-service-config' } } as any,
    });
    const fixture = TestBed.createComponent(DasarBreakpoint);
    await fixture.whenStable();
    expect(breakpointElement(fixture).classList).toContain('from-service-config');
  });

  it('prefers the provider component config over the theme service components', async () => {
    setWidth(900);
    await TestBed.configureTestingModule({
      providers: [
        DasarThemeService,
        {
          provide: DASAR_THEME_PROVIDER,
          useValue: {
            componentConfig: { breakpoint: { breakpointClass: 'from-provider-config' } },
          } as any,
        },
      ],
    }).compileComponents();
    TestBed.inject(DasarThemeService).setGlobalTheme({
      mode: 'light',
      components: { breakpoint: { breakpointClass: 'from-service-config' } } as any,
    });
    const fixture = TestBed.createComponent(DasarBreakpoint);
    await fixture.whenStable();
    const element = breakpointElement(fixture);
    expect(element.classList).toContain('from-provider-config');
    expect(element.classList).not.toContain('from-service-config');
  });

  it('gives the explicit breakpoint-class input priority over the config key', async () => {
    setWidth(900);
    const fixture = await createBreakpoint([
      {
        provide: DASAR_THEME_PROVIDER,
        useValue: {
          componentConfig: { breakpoint: { breakpointClass: 'from-provider-config' } },
        } as any,
      },
    ]);
    fixture.componentRef.setInput('breakpoint-class', 'from-input');
    fixture.detectChanges();
    const element = breakpointElement(fixture);
    expect(element.classList).toContain('from-input');
    expect(element.classList).not.toContain('from-provider-config');
  });
});

describe('DasarBreakpoint breakpoint-style', () => {
  it('applies breakpoint-style to the host', async () => {
    setWidth(900);
    const fixture = await createBreakpoint();
    fixture.componentRef.setInput('breakpoint-style', { paddingTop: '3px' });
    fixture.detectChanges();
    expect(breakpointElement(fixture).style.paddingTop).toBe('3px');
  });

  it('updates the host style when breakpoint-style changes', async () => {
    setWidth(900);
    const fixture = await createBreakpoint();
    fixture.componentRef.setInput('breakpoint-style', { paddingTop: '3px' });
    fixture.detectChanges();
    expect(breakpointElement(fixture).style.paddingTop).toBe('3px');
    fixture.componentRef.setInput('breakpoint-style', { paddingTop: '9px' });
    fixture.detectChanges();
    expect(breakpointElement(fixture).style.paddingTop).toBe('9px');
  });

  it('reads breakpointStyle from the component config', async () => {
    setWidth(900);
    const fixture = await createBreakpoint([
      {
        provide: DASAR_THEME_PROVIDER,
        useValue: {
          componentConfig: { breakpoint: { breakpointStyle: { paddingTop: '6px' } } },
        } as any,
      },
    ]);
    expect(breakpointElement(fixture).style.paddingTop).toBe('6px');
  });

  it('gives the explicit breakpoint-style input priority over the config key', async () => {
    setWidth(900);
    const fixture = await createBreakpoint([
      {
        provide: DASAR_THEME_PROVIDER,
        useValue: {
          componentConfig: { breakpoint: { breakpointStyle: { paddingTop: '6px' } } },
        } as any,
      },
    ]);
    fixture.componentRef.setInput('breakpoint-style', { paddingTop: '11px' });
    fixture.detectChanges();
    expect(breakpointElement(fixture).style.paddingTop).toBe('11px');
  });
});
