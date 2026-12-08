import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarMenu, DasarMenuAppearanceType, DasarMenuComponent } from './dasar-menu';

// The panel lives in an overlay, so the menu opens through its trigger. One root element keeps a comment
// node from the @if out of the overlay's list of root nodes, which it expects to be elements
@Component({
  standalone: true,
  imports: [DasarMenuComponent],
  template: `
    <button class="trigger-btn" [dasarMenuTrigger]="menuTpl">Open</button>
    <ng-template #menuTpl>
      <div>
        @if (appearance()) {
          <dasar-menu [appearance]="appearance()!" [fluid]="fluid()" [items]="items" />
        } @else {
          <dasar-menu [fluid]="fluid()" [items]="items" />
        }
      </div>
    </ng-template>
  `,
})
class BorderlessMenuHost {
  readonly menu = viewChild(DasarMenu);
  appearance = signal<DasarMenuAppearanceType | undefined>(undefined);
  fluid = signal(false);
  items = [
    { label: 'One', value: 1 },
    { label: 'Divider', value: 'div', divider: true },
    { label: 'Two', value: 2 },
  ];
}

describe('DasarMenu borderless component', () => {
  let fixture: ComponentFixture<BorderlessMenuHost>;
  let host: BorderlessMenuHost;

  const panel = () => document.querySelector('.dasar-menu-panel') as HTMLElement | null;
  const open = async () => {
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.trigger-btn') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 50));
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [BorderlessMenuHost] }).compileComponents();
    fixture = TestBed.createComponent(BorderlessMenuHost);
    host = fixture.componentInstance;
  });

  afterEach(() => {
    document.querySelectorAll('dasar-menu').forEach((el) => el.remove());
  });

  it('1. unit: accepts borderless as the appearance input', async () => {
    host.appearance.set('borderless');
    await open();

    expect(host.menu()?.appearance).toBe('borderless');
  });

  it('2. component: borderless puts appearance-borderless on the panel and drops the outline class', async () => {
    host.appearance.set('borderless');
    await open();

    expect(panel()).toBeTruthy();
    expect(panel()!.classList.contains('appearance-borderless')).toBe(true);
    expect(panel()!.classList.contains('appearance-outline')).toBe(false);
  });

  it('3. component: the default appearance has no borderless class', async () => {
    await open();

    expect(panel()).toBeTruthy();
    expect(panel()!.classList.contains('appearance-outline')).toBe(true);
    expect(panel()!.classList.contains('appearance-borderless')).toBe(false);
  });

  it('4. component: fluid together with borderless renders both classes', async () => {
    host.appearance.set('borderless');
    host.fluid.set(true);
    await open();

    expect(panel()!.classList.contains('appearance-borderless')).toBe(true);
    expect(panel()!.classList.contains('fluid')).toBe(true);
    expect(document.querySelector('.dasar-menu-divider')).toBeTruthy();
  });

  it('5. component: switching from borderless back to the default removes the borderless class', async () => {
    host.appearance.set('borderless');
    await open();
    expect(panel()!.classList.contains('appearance-borderless')).toBe(true);

    host.appearance.set('outline');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(panel()!.classList.contains('appearance-borderless')).toBe(false);
    expect(panel()!.classList.contains('appearance-outline')).toBe(true);
  });

  // Case 6 does not apply: the menu forwards no appearance to an inner element
});
