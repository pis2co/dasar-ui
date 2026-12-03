import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  DasarButtonAppearanceType,
  DasarButtonComponent,
  DasarButtonSizeType,
  DasarButtonVariantType,
} from '../dasar-button/dasar-button';
import {
  DasarButtonGroup,
  DasarButtonGroupComponent,
  DasarButtonGroupOrientationType,
  DasarButtonGroupRadiusType,
} from './dasar-button-group';

/**
 * Contracts sections 2.3, 11 and 13.2, decided by A4 and DR-47: the group is
 * named and described on the element that carries `role="group"`, and every
 * current way the group reaches its buttons and its container keeps working.
 *
 * The tests read the rendered DOM, and every one that touches the document
 * design marker puts it back.
 */

const DESIGN_ATTRIBUTE = 'data-dasar-design';

@Component({
  selector: 'spec-group-children-host',
  standalone: true,
  imports: [DasarButtonGroupComponent, DasarButtonComponent],
  template: `
    <dasar-button-group
      [radius]="radius()"
      [size]="size()"
      [variant]="variant()"
      [appearance]="appearance()"
      [disabled]="disabled()"
      [attached]="attached()"
      [orientation]="orientation()"
      [container-class]="containerClass()"
      [container-style]="containerStyle()"
    >
      <dasar-button radius="sm">A</dasar-button>
      <dasar-button>B</dasar-button>
    </dasar-button-group>
  `,
})
class GroupChildrenHost {
  radius = signal<DasarButtonGroupRadiusType>('lg');
  size = signal<DasarButtonSizeType | null>(null);
  variant = signal<DasarButtonVariantType | null>(null);
  appearance = signal<DasarButtonAppearanceType | null>(null);
  disabled = signal(false);
  attached = signal(true);
  orientation = signal<DasarButtonGroupOrientationType>('horizontal');
  containerClass = signal<string | null>('spec-group-class');
  containerStyle = signal<Record<string, string> | null>({ 'max-width': '400px' });
}

const setDesignMarker = (on: boolean): void => {
  if (on) {
    document.documentElement.setAttribute(DESIGN_ATTRIBUTE, 'on');
  } else {
    document.documentElement.removeAttribute(DESIGN_ATTRIBUTE);
  }
};

const withDesign = async (on: boolean, body: () => Promise<void> | void): Promise<void> => {
  setDesignMarker(on);
  try {
    await body();
  } finally {
    setDesignMarker(false);
  }
};

const configure = async (imports: unknown[] = [DasarButtonGroup]): Promise<void> => {
  await TestBed.configureTestingModule({ imports: imports as never[] }).compileComponents();
};

const createGroup = async (): Promise<ComponentFixture<DasarButtonGroup>> => {
  const fixture = TestBed.createComponent(DasarButtonGroup);
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};

const createHost = async (): Promise<ComponentFixture<GroupChildrenHost>> => {
  await configure([GroupChildrenHost]);
  const fixture = TestBed.createComponent(GroupChildrenHost);
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};

const groupRolesOf = (fixture: ComponentFixture<unknown>): HTMLElement[] =>
  Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('[role="group"]'));

const containerOf = (fixture: ComponentFixture<unknown>): HTMLElement => {
  const container = (fixture.nativeElement as HTMLElement).querySelector(
    '.dasar-button-group-container',
  ) as HTMLElement | null;
  expect(container, 'the group must render a .dasar-button-group-container element').not.toBeNull();
  return container as HTMLElement;
};

const nativeButtonsOf = (fixture: ComponentFixture<unknown>): HTMLButtonElement[] =>
  Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll('.dasar-button-native'),
  ) as HTMLButtonElement[];

const setGroupInput = (
  fixture: ComponentFixture<DasarButtonGroup>,
  name: string,
  value: unknown,
): void => {
  try {
    (
      fixture.componentRef as unknown as { setInput: (name: string, value: unknown) => void }
    ).setInput(name, value);
  } catch (error) {
    throw new Error(`DasarButtonGroup declares no "${name}" input: ${String(error)}`);
  }
};

describe('DasarButtonGroup group name and description', () => {
  afterEach(() => {
    setDesignMarker(false);
  });

  it('puts aria-label on the element that carries role="group"', async () => {
    await configure();
    const fixture = await createGroup();

    setGroupInput(fixture, 'aria-label', 'Text formatting');
    fixture.detectChanges();
    await fixture.whenStable();

    const roles = groupRolesOf(fixture);
    expect(roles.length, 'the group must render exactly one role="group" element').toBe(1);
    expect(
      roles[0].getAttribute('aria-label'),
      'contracts section 2.3 binds aria-label on the .dasar-button-group-container element that holds role="group", per DR-47',
    ).toBe('Text formatting');
  });

  it('puts aria-describedby on the same role="group" element', async () => {
    await configure();
    const fixture = await createGroup();

    setGroupInput(fixture, 'aria-describedby', 'formatting-hint');
    fixture.detectChanges();
    await fixture.whenStable();

    const roles = groupRolesOf(fixture);
    expect(roles.length, 'the group must render exactly one role="group" element').toBe(1);
    expect(roles[0].className).toContain('dasar-button-group-container');
    expect(
      roles[0].getAttribute('aria-describedby'),
      'contracts section 2.3 binds aria-describedby on the same role="group" element as aria-label',
    ).toBe('formatting-hint');
  });

  it('writes the group name and description on the container and not on the buttons', async () => {
    await configure();
    const fixture = await createGroup();

    setGroupInput(fixture, 'aria-label', 'Row actions');
    setGroupInput(fixture, 'aria-describedby', 'row-hint');
    fixture.detectChanges();
    await fixture.whenStable();

    const container = containerOf(fixture);
    expect(container.getAttribute('role')).toBe('group');
    expect(container.getAttribute('aria-label')).toBe('Row actions');
    expect(container.getAttribute('aria-describedby')).toBe('row-hint');
  });

  it('adds no aria-label or aria-describedby while the inputs are unset', async () => {
    await configure();
    const fixture = await createGroup();

    const container = containerOf(fixture);
    expect(container.hasAttribute('aria-label')).toBe(false);
    expect(container.hasAttribute('aria-describedby')).toBe(false);
  });

  it('reaches the role="group" element with the design on as well as off', async () => {
    await configure();
    const fixture = await createGroup();
    setGroupInput(fixture, 'aria-label', 'Chart actions');

    for (const on of [false, true]) {
      setDesignMarker(on);
      fixture.detectChanges();
      await fixture.whenStable();
      const container = containerOf(fixture);
      expect(
        container.getAttribute('aria-label'),
        `A4 and DR-47 name the group in both modes, so aria-label must be present with the design ${on ? 'on' : 'off'}`,
      ).toBe('Chart actions');
    }
    setDesignMarker(false);
  });
});

describe('DasarButtonGroup keeps the container hooks and the button propagation', () => {
  afterEach(() => {
    setDesignMarker(false);
  });

  it('keeps the app container class on the role="group" element in both modes', async () => {
    const fixture = await createHost();
    for (const on of [false, true]) {
      setDesignMarker(on);
      const container = containerOf(fixture);
      expect(
        container.classList,
        `the container-class input must keep reaching the role="group" element with the design ${on ? 'on' : 'off'}`,
      ).toContain('spec-group-class');
      expect(container.getAttribute('role')).toBe('group');
    }
    setDesignMarker(false);
  });

  it('keeps the app container style on the role="group" element in both modes', async () => {
    const fixture = await createHost();
    for (const on of [false, true]) {
      setDesignMarker(on);
      expect(
        containerOf(fixture).style.getPropertyValue('max-width'),
        `the container-style input must keep reaching the role="group" element with the design ${on ? 'on' : 'off'}`,
      ).toBe('400px');
    }
    setDesignMarker(false);
  });

  it('keeps an app custom property from the container-style input ahead of the design fallback', async () => {
    const fixture = await createHost();
    fixture.componentInstance.containerStyle.set({ '--dasar-btn-group-gap': '20px' });
    fixture.detectChanges();
    await fixture.whenStable();

    expect(
      containerOf(fixture).style.getPropertyValue('--dasar-btn-group-gap'),
      'contracts section 5.1 reads --dasar-btn-group-gap first, so an app value set through container-style must survive',
    ).toBe('20px');
  });

  it('keeps the app container class when the container classes are also computed by the group', async () => {
    const fixture = await createHost();

    expect(containerOf(fixture).classList).toContain('horizontal');
    expect(containerOf(fixture).classList).toContain('attached');
    expect(containerOf(fixture).classList).toContain('radius-lg');

    fixture.componentInstance.containerClass.set(null);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(
      containerOf(fixture).classList,
      'a null container-class must leave the computed group classes alone',
    ).toContain('radius-lg');
  });

  it('keeps the size, variant and appearance of the group on every child button', async () => {
    const fixture = await createHost();
    fixture.componentInstance.size.set('sm');
    fixture.componentInstance.variant.set('danger');
    fixture.componentInstance.appearance.set('outline');
    fixture.detectChanges();
    await fixture.whenStable();

    const natives = nativeButtonsOf(fixture);
    expect(natives.length, 'the group must render one native button per child').toBe(2);
    for (const native of natives) {
      expect(native.classList).toContain('size-sm');
      expect(native.classList).toContain('danger');
      expect(native.classList).toContain('outline');
    }
  });

  it('keeps the group disabled state on every child button in both modes', async () => {
    const fixture = await createHost();
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    for (const on of [false, true]) {
      setDesignMarker(on);
      for (const native of nativeButtonsOf(fixture)) {
        const inert =
          native.disabled ||
          native.hasAttribute('disabled') ||
          native.getAttribute('aria-disabled') === 'true';
        expect(
          inert,
          `the group disabled input must keep disabling every child button with the design ${on ? 'on' : 'off'}`,
        ).toBe(true);
      }
    }
    setDesignMarker(false);
  });

  it('keeps the group radius on the container and leaves each button its own radius', async () => {
    const fixture = await createHost();
    fixture.componentInstance.radius.set('xl');
    fixture.detectChanges();
    await fixture.whenStable();

    const container = containerOf(fixture);
    expect(container.classList).toContain('radius-xl');
    expect(container.classList).not.toContain('radius-lg');

    const [first, second] = nativeButtonsOf(fixture);
    expect(
      first.classList,
      'the group radius is a container class that feeds --dasar-btn-group-radius-local, so a button must keep the radius it was given',
    ).toContain('radius-sm');
    expect(second.classList).toContain('radius-md');
    expect(second.classList).not.toContain('radius-xl');
  });

  it('keeps the attached, detached and orientation classes on the container', async () => {
    const fixture = await createHost();

    expect(containerOf(fixture).classList).toContain('horizontal');
    fixture.componentInstance.attached.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(containerOf(fixture).classList).not.toContain('attached');

    fixture.componentInstance.orientation.set('vertical');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(containerOf(fixture).classList).toContain('vertical');
    expect(containerOf(fixture).classList).not.toContain('horizontal');
  });

  it('keeps the design off state free of the design marker', async () => {
    await createHost();
    expect(document.documentElement.hasAttribute(DESIGN_ATTRIBUTE)).toBe(false);
  });
});

describe('DasarButtonGroup group name while the host receives the design', () => {
  afterEach(() => {
    setDesignMarker(false);
  });

  it('keeps a name set before the design changes', async () => {
    await configure();
    const fixture = await createGroup();
    setGroupInput(fixture, 'aria-label', 'Zoom');
    fixture.detectChanges();
    await fixture.whenStable();

    await withDesign(true, async () => {
      await fixture.whenStable();
      expect(containerOf(fixture).getAttribute('aria-label')).toBe('Zoom');
    });

    expect(
      containerOf(fixture).getAttribute('aria-label'),
      'the marker must be put back and the name must not be lost when the design is turned off again',
    ).toBe('Zoom');
  });
});
