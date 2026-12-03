import { ApplicationRef, Component, reflectComponentType, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarMenu, DasarMenuComponent, DasarMenuItem, DasarMenuPlacementType } from './dasar-menu';
import { DASAR_THEME_PROVIDER } from '../dasar-theme-provider/dasar-theme-provider';
import { DasarThemeService } from '../../services/theme.service';

/**
 * The new section inputs of dasar-menu are not declared yet, so a template
 * binding to one of them stops every spec from compiling. They are reached
 * through the component instance instead, after the input is looked up in the
 * component metadata.
 */
@Component({
  standalone: true,
  imports: [DasarMenuComponent],
  template: `
    <button class="trigger-new-inputs" [dasarMenuTrigger]="menuTpl">Open menu</button>
    <ng-template #menuTpl>
      <dasar-menu [items]="items" />
    </ng-template>
  `,
})
class MenuNewInputsHost {
  readonly items: DasarMenuItem[] = [
    { label: 'One', value: 1 },
    { label: 'Divider', value: 'divider', divider: true },
    { label: 'Two', value: 2 },
  ];
}

@Component({
  standalone: true,
  imports: [DasarMenuComponent],
  template: `
    <button
      class="trigger-guard"
      [dasarMenuTrigger]="menuTpl"
      [dasarMenuTriggerPlacement]="placement()"
    >
      Open
    </button>
    <ng-template #menuTpl>
      <dasar-menu
        [items]="items"
        [placement]="placement()"
        [fluid]="fluid()"
        (onItemClick)="clicks.set([...clicks(), $event])"
      />
    </ng-template>
  `,
})
class MenuGuardHost {
  placement = signal<DasarMenuPlacementType>('bottom-start');
  fluid = signal(false);
  clicks = signal<DasarMenuItem[]>([]);
  items: DasarMenuItem[] = [
    { label: 'One', value: 1 },
    { label: 'Two', value: 2 },
    { label: 'Disabled Item', value: 3, disabled: true },
  ];
}

@Component({
  standalone: true,
  imports: [DasarMenuComponent],
  template: `
    <button class="trigger-custom-guard" [dasarMenuTrigger]="customTpl">Open</button>
    <ng-template #customTpl>
      <dasar-menu [items]="items">
        <ng-template menu-item-template let-item let-i="index">
          <span class="custom-guard-label">{{ i }}: {{ item.label }}</span>
        </ng-template>
      </dasar-menu>
    </ng-template>
  `,
})
class MenuCustomGuardHost {
  items: DasarMenuItem[] = [
    { label: 'A long custom label one', value: 'a' },
    { label: 'A long custom label two', value: 'b' },
  ];
}

const menuElement = () => document.querySelector('dasar-menu') as HTMLElement | null;
const panel = () => document.querySelector('.dasar-menu-panel') as HTMLElement | null;
const items = () => Array.from(document.querySelectorAll('.dasar-menu-item')) as HTMLElement[];
const labelFor = (index: number) =>
  items()[index]?.querySelector('.dasar-menu-item-label') as HTMLElement | null;

async function openMenu(fixture: ComponentFixture<unknown>, triggerSelector: string) {
  const trigger = fixture.nativeElement.querySelector(triggerSelector) as HTMLElement | null;
  expect(trigger, `the host must render ${triggerSelector}`).not.toBeNull();
  trigger!.click();
  await fixture.whenStable();
  await new Promise((resolve) => setTimeout(resolve, 50));
  fixture.detectChanges();
}

async function createHost<T>(
  hostType: new (...args: any[]) => T,
  componentConfig: Record<string, unknown> = {},
): Promise<ComponentFixture<T>> {
  TestBed.resetTestingModule();
  await TestBed.configureTestingModule({
    imports: [hostType],
    providers: [
      {
        provide: DASAR_THEME_PROVIDER,
        useValue: { componentConfig },
      },
    ],
  }).compileComponents();
  const fixture = TestBed.createComponent(hostType);
  createdFixtures.push(fixture as ComponentFixture<any>);
  fixture.detectChanges();
  return fixture;
}

/** Fixtures of the current test, destroyed before the test module goes away. */
const createdFixtures: ComponentFixture<any>[] = [];
let designMarkerBefore: string | null = null;

const rememberDesignMarker = (): void => {
  designMarkerBefore = document.documentElement.getAttribute('data-dasar-design');
};

/**
 * Escape closes the menu through the primitive, which is the only way to let
 * the overlay detach its content and unregister itself. Removing the element
 * by hand would leave an open overlay and its timers behind.
 */
async function closeOpenMenus(): Promise<void> {
  for (let round = 0; round < 2; round += 1) {
    if (!document.querySelector('dasar-menu')) return;
    const menu = document.querySelector('dasar-menu') as HTMLElement;
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    const started = Date.now();
    while (document.querySelector('dasar-menu') && Date.now() - started < 300) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
  }
}

/** Leaves the window and the document as the next spec expects to find them. */
async function teardownMenuEnvironment(): Promise<void> {
  await closeOpenMenus();
  for (const fixture of createdFixtures.splice(0)) {
    if (!fixture.componentRef.hostView.destroyed) fixture.destroy();
  }
  try {
    TestBed.inject(DasarThemeService, null as unknown as DasarThemeService)?.setNewDesign(false);
  } catch {
    // the test module is already gone, so no design setting is left to put back
  }
  if (designMarkerBefore === null) document.documentElement.removeAttribute('data-dasar-design');
  else document.documentElement.setAttribute('data-dasar-design', designMarkerBefore);
  TestBed.resetTestingModule();
  document.querySelectorAll('dasar-menu').forEach((element) => element.remove());
  await new Promise((resolve) => setTimeout(resolve, 0));
  designMarkerBefore = null;
}

function menuInstance(): any {
  const element = menuElement();
  expect(element, 'the menu must be open before an input can be set').not.toBeNull();
  const instance = (globalThis as any).ng?.getComponent?.(element);
  expect(instance, 'the dasar-menu component instance must be reachable').toBeTruthy();
  return instance;
}

/**
 * Writes an input that the component does not declare yet. The lookup in the
 * component metadata is what fails first while the input is missing, so the
 * failure names the missing input instead of a type error.
 */
function applyInputs(values: Record<string, unknown>): void {
  const declaredInputs = reflectComponentType(DasarMenu)!.inputs;
  const instance = menuInstance();
  for (const [templateName, value] of Object.entries(values)) {
    const declared = declaredInputs.find((input) => input.templateName === templateName);
    expect(
      declared,
      `dasar-menu must declare the ${templateName} input with that template name, contracts section 2.5`,
    ).toBeTruthy();
    if (!declared) throw new Error(`dasar-menu does not declare the ${templateName} input`);
    instance[declared.propName] = value;
  }
  (globalThis as any).ng.applyChanges(instance);
}

describe('DasarMenu section inputs', () => {
  beforeEach(rememberDesignMarker);

  afterEach(teardownMenuEnvironment);

  it('declares the four new section inputs with their contracts template names', () => {
    const declared = reflectComponentType(DasarMenu)!.inputs.map((input) => input.templateName);
    expect(declared, 'divider-class must be declared as a kebab case input').toContain(
      'divider-class',
    );
    expect(declared, 'divider-style must be declared as a kebab case input').toContain(
      'divider-style',
    );
    expect(declared, 'label-class must be declared as a kebab case input').toContain('label-class');
    expect(declared, 'label-style must be declared as a kebab case input').toContain('label-style');
    expect(declared, 'the current camel case inputs must stay unnamed, DR-44').toEqual(
      expect.arrayContaining([
        'items',
        'itemClass',
        'itemStyle',
        'panelClass',
        'panelStyle',
        'containerClass',
        'containerStyle',
        'size',
        'radius',
        'appearance',
        'placement',
        'disabled',
        'fluid',
      ]),
    );
  });

  it('adds divider-class and divider-style to the divider element', async () => {
    const fixture = await createHost(MenuNewInputsHost);
    await openMenu(fixture, '.trigger-new-inputs');
    applyInputs({ 'divider-class': 'app-divider', 'divider-style': { margin: '2px' } });

    const divider = document.querySelector('.dasar-menu-divider') as HTMLElement | null;
    expect(divider, 'the menu must render one divider').not.toBeNull();
    expect(
      divider!.classList,
      'divider-class must be added to .dasar-menu-divider, the divider section input is missing',
    ).toContain('app-divider');
    expect(
      divider!.style.getPropertyValue('margin'),
      'divider-style must be applied to .dasar-menu-divider, the divider style input is missing',
    ).toBe('2px');
  });

  it('adds label-class and label-style to the item label element', async () => {
    const fixture = await createHost(MenuNewInputsHost);
    await openMenu(fixture, '.trigger-new-inputs');
    applyInputs({ 'label-class': 'app-label', 'label-style': { color: 'rgb(1, 2, 3)' } });

    const label = labelFor(0);
    expect(label, 'the menu must render a default item label').not.toBeNull();
    expect(
      label!.classList,
      'label-class must be added to .dasar-menu-item-label, the label section input is missing',
    ).toContain('app-label');
    expect(
      label!.style.getPropertyValue('color'),
      'label-style must be applied to .dasar-menu-item-label, the label style input is missing',
    ).toBe('rgb(1, 2, 3)');
  });

  it('reads the divider and label section keys from the component config', async () => {
    const fixture = await createHost(MenuNewInputsHost, {
      menu: {
        dividerClass: 'cfg-divider',
        dividerStyle: { margin: '3px' },
        labelClass: 'cfg-label',
        labelStyle: { color: 'rgb(4, 5, 6)' },
      },
    });
    await openMenu(fixture, '.trigger-new-inputs');

    const divider = document.querySelector('.dasar-menu-divider') as HTMLElement | null;
    const label = labelFor(0);
    expect(divider, 'the menu must render one divider').not.toBeNull();
    expect(label, 'the menu must render a default item label').not.toBeNull();
    expect(
      divider!.classList,
      'dividerClass must be read from the menu component config',
    ).toContain('cfg-divider');
    expect(
      divider!.style.getPropertyValue('margin'),
      'dividerStyle must be read from the menu component config',
    ).toBe('3px');
    expect(label!.classList, 'labelClass must be read from the menu component config').toContain(
      'cfg-label',
    );
    expect(
      label!.style.getPropertyValue('color'),
      'labelStyle must be read from the menu component config',
    ).toBe('rgb(4, 5, 6)');
  });

  it('gives the explicit divider and label inputs priority over the component config', async () => {
    const fixture = await createHost(MenuNewInputsHost, {
      menu: {
        dividerClass: 'cfg-divider',
        dividerStyle: { margin: '3px' },
        labelClass: 'cfg-label',
        labelStyle: { color: 'rgb(4, 5, 6)' },
      },
    });
    await openMenu(fixture, '.trigger-new-inputs');
    applyInputs({
      'divider-class': 'app-divider',
      'divider-style': { margin: '2px' },
      'label-class': 'app-label',
      'label-style': { color: 'rgb(1, 2, 3)' },
    });

    const divider = document.querySelector('.dasar-menu-divider') as HTMLElement | null;
    const label = labelFor(0);
    expect(divider, 'the menu must render one divider').not.toBeNull();
    expect(label, 'the menu must render a default item label').not.toBeNull();
    expect(
      divider!.classList.contains('cfg-divider'),
      'the explicit divider-class must replace the config class, not both at once',
    ).toBe(false);
    expect(divider!.classList, 'the explicit divider-class must win').toContain('app-divider');
    expect(divider!.style.getPropertyValue('margin'), 'the explicit divider-style must win').toBe(
      '2px',
    );
    expect(
      label!.classList.contains('cfg-label'),
      'the explicit label-class must replace the config class, not both at once',
    ).toBe(false);
    expect(label!.classList, 'the explicit label-class must win').toContain('app-label');
    expect(label!.style.getPropertyValue('color'), 'the explicit label-style must win').toBe(
      'rgb(1, 2, 3)',
    );
  });

  it('binds container-class and container-style to the dasar-menu host', async () => {
    const fixture = await createHost(MenuNewInputsHost);
    await openMenu(fixture, '.trigger-new-inputs');
    applyInputs({ containerClass: 'app-container', containerStyle: { padding: '6px' } });

    const menu = menuElement();
    expect(menu, 'the menu host must exist while the menu is open').not.toBeNull();
    expect(
      menu!.classList,
      'containerClass must be bound to the dasar-menu host, DR-40 is not fixed',
    ).toContain('app-container');
    expect(menu!.classList, 'the dasar-menu base class must stay on the host').toContain(
      'dasar-menu',
    );
    expect(
      menu!.style.getPropertyValue('padding'),
      'containerStyle must be bound to the dasar-menu host, DR-40 is not fixed',
    ).toBe('6px');
  });

  it('reads container-class and container-style from the component config', async () => {
    const fixture = await createHost(MenuNewInputsHost, {
      menu: { containerClass: 'cfg-container', containerStyle: { padding: '7px' } },
    });
    await openMenu(fixture, '.trigger-new-inputs');

    const menu = menuElement();
    expect(menu, 'the menu host must exist while the menu is open').not.toBeNull();
    expect(menu!.classList, 'containerClass must be read from the component config').toContain(
      'cfg-container',
    );
    expect(
      menu!.style.getPropertyValue('padding'),
      'containerStyle must be read from the component config',
    ).toBe('7px');
  });

  it('gives the explicit container-class and container-style priority over the component config', async () => {
    const fixture = await createHost(MenuNewInputsHost, {
      menu: { containerClass: 'cfg-container', containerStyle: { padding: '7px' } },
    });
    await openMenu(fixture, '.trigger-new-inputs');
    applyInputs({ containerClass: 'app-container', containerStyle: { padding: '6px' } });

    const menu = menuElement();
    expect(menu, 'the menu host must exist while the menu is open').not.toBeNull();
    expect(
      menu!.classList.contains('cfg-container'),
      'the explicit containerClass must replace the config class, not both at once',
    ).toBe(false);
    expect(menu!.classList, 'the explicit containerClass must win').toContain('app-container');
    expect(menu!.style.getPropertyValue('padding'), 'the explicit containerStyle must win').toBe(
      '6px',
    );
  });
});

describe('DasarMenu label titles', () => {
  const themeService = (): DasarThemeService => TestBed.inject(DasarThemeService);

  /** The menu lives in an overlay, so the app wide tick is what re-renders it. */
  const refreshOverlay = (fixture: ComponentFixture<unknown>): void => {
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();
  };

  const labelTitles = (): (string | null)[] =>
    (Array.from(document.querySelectorAll('.dasar-menu-item-label')) as HTMLElement[]).map(
      (label) => label.getAttribute('title'),
    );

  beforeEach(rememberDesignMarker);

  afterEach(teardownMenuEnvironment);

  it('adds no title to a default item label while the design is off', async () => {
    const fixture = await createHost(MenuGuardHost);
    await openMenu(fixture, '.trigger-guard');
    expect(themeService().newDesign(), 'the design setting starts off').toBe(false);

    expect(labelTitles().length, 'the guard host renders three default labels').toBe(3);
    expect(
      labelTitles(),
      'a default item label must have no title while the design is off, A7 applies only with the design on',
    ).toEqual([null, null, null]);
  });

  it('gives every default item label its full text as the title while the design is on', async () => {
    const fixture = await createHost(MenuGuardHost);
    await openMenu(fixture, '.trigger-guard');
    themeService().setNewDesign(true);
    refreshOverlay(fixture);

    expect(labelTitles().length, 'the guard host renders three default labels').toBe(3);
    expect(
      labelTitles(),
      'the default item label must carry item.label as its title while the design is on, the A7 title is missing',
    ).toEqual(['One', 'Two', 'Disabled Item']);
  });

  it('follows a change of the design setting while the menu is open', async () => {
    const fixture = await createHost(MenuGuardHost);
    await openMenu(fixture, '.trigger-guard');
    expect(labelTitles(), 'the title starts absent with the design off').toEqual([
      null,
      null,
      null,
    ]);

    themeService().setNewDesign(true);
    refreshOverlay(fixture);
    expect(
      labelTitles(),
      'turning the design on must add the title without reopening the menu',
    ).toEqual(['One', 'Two', 'Disabled Item']);

    themeService().setNewDesign(false);
    refreshOverlay(fixture);
    expect(
      labelTitles(),
      'turning the design off must remove the title again without reopening the menu',
    ).toEqual([null, null, null]);
  });

  it('adds no generated title to a custom item template in either design mode', async () => {
    const fixture = await createHost(MenuCustomGuardHost);
    await openMenu(fixture, '.trigger-custom-guard');

    const customLabels = () =>
      Array.from(document.querySelectorAll('.custom-guard-label')) as HTMLElement[];
    expect(customLabels().length, 'the custom item template still renders').toBe(2);
    expect(
      customLabels().map((label) => label.textContent?.trim()),
      'the custom item template keeps the item and index context',
    ).toEqual(['0: A long custom label one', '1: A long custom label two']);
    expect(
      document.querySelectorAll('.dasar-menu-item-label').length,
      'a custom item template must not render the default label',
    ).toBe(0);

    for (const mode of [false, true]) {
      themeService().setNewDesign(mode);
      refreshOverlay(fixture);
      for (const label of customLabels()) {
        expect(
          label.hasAttribute('title'),
          `app content from menu-item-template must not gain a generated title with the design ${
            mode ? 'on' : 'off'
          }`,
        ).toBe(false);
      }
      for (const item of items()) {
        expect(
          item.hasAttribute('title'),
          `the item element must not gain a generated title with the design ${mode ? 'on' : 'off'}`,
        ).toBe(false);
      }
    }
  });
});

describe('DasarMenu current behaviour guards', () => {
  beforeEach(rememberDesignMarker);

  afterEach(teardownMenuEnvironment);

  it('keeps the item click output and the close on click', async () => {
    const fixture = await createHost(MenuGuardHost);
    await openMenu(fixture, '.trigger-guard');

    items()[0].click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.componentInstance.clicks().length).toBe(1);
    expect(fixture.componentInstance.clicks()[0].value).toBe(1);
    expect(panel(), 'an item click still closes the menu').toBeNull();
  });

  it('keeps a disabled item inert and keeps the menu open', async () => {
    const fixture = await createHost(MenuGuardHost);
    await openMenu(fixture, '.trigger-guard');

    const disabledItem = items()[2];
    expect(disabledItem.classList, 'the disabled item keeps its class').toContain('disabled');
    expect(
      disabledItem.getAttribute('data-disabled'),
      'the headless menu item still marks a disabled item',
    ).not.toBeNull();
    disabledItem.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.componentInstance.clicks().length).toBe(0);
    expect(panel(), 'a disabled item does not close the menu').toBeTruthy();
  });

  it('keeps menus reachable with a roving tabindex on the items', async () => {
    const fixture = await createHost(MenuGuardHost);
    await openMenu(fixture, '.trigger-guard');

    const rendered = items();
    expect(rendered.length).toBe(3);
    for (const item of rendered) {
      expect(item.getAttribute('role'), 'the headless menu item keeps the menuitem role').toBe(
        'menuitem',
      );
    }
    expect(rendered[0].getAttribute('tabindex'), 'the first item stays in the tab order').toBe('0');
    expect(rendered[1].getAttribute('tabindex'), 'later items stay out of the tab order').toBe(
      '-1',
    );

    rendered[0].focus();
    items()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(
      items()[1].getAttribute('tabindex'),
      'ArrowDown must move the roving tabindex to the next item',
    ).toBe('0');
    expect(document.activeElement, 'ArrowDown must move focus to the next item').toBe(items()[1]);
  });

  it('keeps a requested placement on the menu host', async () => {
    const fixture = await createHost(MenuGuardHost);
    fixture.componentInstance.placement.set('top-end');
    fixture.detectChanges();
    await openMenu(fixture, '.trigger-guard');

    const menu = menuElement();
    expect(menu, 'the menu host must exist while the menu is open').not.toBeNull();
    const placement = menu!.getAttribute('data-placement');
    expect(placement, 'the overlay must still write data-placement on the host').toBeTruthy();
    // The overlay flips from the real viewport, which jsdom cannot compute, so
    // the request itself is only checked to stay on the top side.
    expect(placement!.startsWith('top'), `unexpected placement ${placement}`).toBe(true);
  });

  it('keeps the fluid panel class and the panel classes of the current surface', async () => {
    const fixture = await createHost(MenuGuardHost);
    fixture.componentInstance.fluid.set(true);
    fixture.detectChanges();
    await openMenu(fixture, '.trigger-guard');

    const renderedPanel = panel();
    expect(renderedPanel, 'the panel must render').not.toBeNull();
    expect(renderedPanel!.classList, 'fluid still marks the panel').toContain('fluid');
    expect(renderedPanel!.classList, 'the default size class stays').toContain('size-md');
    expect(renderedPanel!.classList, 'the default radius class stays').toContain('radius-md');
    expect(renderedPanel!.classList, 'the default appearance class stays').toContain(
      'appearance-outline',
    );
  });
});
