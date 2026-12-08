import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarDrawer, DasarDrawerAppearanceType, DasarDrawerComponent } from './dasar-drawer';

@Component({
  standalone: true,
  imports: [DasarDrawerComponent],
  template: `
    @if (appearance()) {
      <dasar-drawer [show]="true" [appearance]="appearance()!" [body-fluid]="bodyFluid()" label="Title">
        <p class="body-text">Body</p>
      </dasar-drawer>
    } @else {
      <dasar-drawer [show]="true" [body-fluid]="bodyFluid()" label="Title">
        <p class="body-text">Body</p>
      </dasar-drawer>
    }
  `,
})
class BorderlessDrawerHost {
  appearance = signal<DasarDrawerAppearanceType | undefined>(undefined);
  bodyFluid = signal(false);
}

describe('DasarDrawer borderless component', () => {
  let fixture: ComponentFixture<BorderlessDrawerHost>;
  let host: BorderlessDrawerHost;

  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const panel = () =>
    fixture.nativeElement.querySelector('.dasar-drawer-container') as HTMLElement | null;
  const body = () =>
    fixture.nativeElement.querySelector('.dasar-drawer-body') as HTMLElement | null;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [BorderlessDrawerHost] }).compileComponents();
    fixture = TestBed.createComponent(BorderlessDrawerHost);
    host = fixture.componentInstance;
  });

  afterEach(() => {
    document.body.style.overflow = '';
  });

  it('1. unit: accepts borderless as the appearance input', async () => {
    host.appearance.set('borderless');
    await settle();

    const drawer = fixture.debugElement.children[0].componentInstance as DasarDrawer;
    expect(drawer.appearance).toBe('borderless');
  });

  it('2. component: borderless puts appearance-borderless on the container and drops the outline class', async () => {
    host.appearance.set('borderless');
    await settle();

    expect(panel()).toBeTruthy();
    expect(panel()!.classList.contains('appearance-borderless')).toBe(true);
    expect(panel()!.classList.contains('appearance-outline')).toBe(false);
  });

  it('3. component: the default appearance has no borderless class', async () => {
    await settle();

    expect(panel()).toBeTruthy();
    expect(panel()!.classList.contains('appearance-outline')).toBe(true);
    expect(panel()!.classList.contains('appearance-borderless')).toBe(false);
  });

  it('4. component: body-fluid together with borderless renders both classes', async () => {
    host.appearance.set('borderless');
    host.bodyFluid.set(true);
    await settle();

    expect(panel()!.classList.contains('appearance-borderless')).toBe(true);
    expect(body()!.classList.contains('fluid')).toBe(true);
    expect(fixture.nativeElement.querySelector('.body-text')).toBeTruthy();
  });

  it('5. component: switching from borderless back to the default removes the borderless class', async () => {
    host.appearance.set('borderless');
    await settle();
    expect(panel()!.classList.contains('appearance-borderless')).toBe(true);

    host.appearance.set('outline');
    await settle();

    expect(panel()!.classList.contains('appearance-borderless')).toBe(false);
    expect(panel()!.classList.contains('appearance-outline')).toBe(true);
  });

  // Case 6 does not apply: the drawer forwards no appearance to an inner element
});
