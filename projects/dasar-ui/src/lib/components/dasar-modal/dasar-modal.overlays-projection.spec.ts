import { Component, signal, Type, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DasarModal, DasarModalComponent } from './dasar-modal';

/**
 * Modal case 13 for every slot kind: a direct element, a root inside @if and a
 * marked ng-container must each reach the matching section, and a conditional
 * must remove and restore the content. The extra header directive and the extra
 * header row do not exist until the change that this file describes is written,
 * so those fail first
 *
 * The trigger template is rendered by the dialog portal, whose view this
 * harness updates by closing and opening the dialog rather than by a live change
 * detection pass. Live toggling inside an open dialog is a browser check
 */

type SlotKind = 'header' | 'extraHeader' | 'close' | 'action';
type SlotForm = 'direct' | 'conditional' | 'container';

@Component({
  standalone: true,
  imports: [DasarModalComponent],
  template: `
    <button class="overlays-trigger" [dasarModalTrigger]="modalTpl">Open</button>
    <ng-template #modalTpl>
      <dasar-modal [closable]="false">
        <div header-slot class="probe-header">Header text</div>
        <div extra-header-slot class="probe-extra">Extra text</div>
        <div action-slot class="probe-action">Action text</div>
        <button close-slot class="probe-close">Close text</button>
      </dasar-modal>
    </ng-template>
  `,
})
class DirectHost {}

@Component({
  standalone: true,
  imports: [DasarModalComponent],
  template: `
    <button class="overlays-trigger" [dasarModalTrigger]="modalTpl">Open</button>
    <ng-template #modalTpl>
      <dasar-modal [closable]="false">
        @if (visible()) {
          <div header-slot class="probe-header">Header text</div>
        }
        @if (visible()) {
          <div extra-header-slot class="probe-extra">Extra text</div>
        }
        @if (visible()) {
          <div action-slot class="probe-action">Action text</div>
        }
        @if (visible()) {
          <button close-slot class="probe-close">Close text</button>
        }
      </dasar-modal>
    </ng-template>
  `,
})
class ConditionalHost {
  visible = signal(true);
}

@Component({
  standalone: true,
  imports: [DasarModalComponent],
  template: `
    <button class="overlays-trigger" [dasarModalTrigger]="modalTpl">Open</button>
    <ng-template #modalTpl>
      <dasar-modal [closable]="false">
        <ng-container header-slot>
          <div header-slot class="probe-header">Header text</div>
        </ng-container>
        <ng-container extra-header-slot>
          <div extra-header-slot class="probe-extra">Extra text</div>
        </ng-container>
        <ng-container action-slot>
          <div action-slot class="probe-action">Action text</div>
        </ng-container>
        <ng-container close-slot>
          <button close-slot class="probe-close">Close text</button>
        </ng-container>
      </dasar-modal>
    </ng-template>
  `,
})
class ContainerHost {}

const HOSTS: Record<SlotForm, Type<unknown>> = {
  direct: DirectHost,
  conditional: ConditionalHost,
  container: ContainerHost,
};

const SECTIONS: Record<SlotKind, { section: string; content: string; text: string }> = {
  header: {
    section: '.dasar-modal-header-content',
    content: '.probe-header',
    text: 'Header text',
  },
  extraHeader: {
    section: '.dasar-modal-extra-header',
    content: '.probe-extra',
    text: 'Extra text',
  },
  close: { section: '.dasar-modal-close', content: '.probe-close', text: 'Close text' },
  action: { section: '.dasar-modal-actions', content: '.probe-action', text: 'Action text' },
};

const FORMS: { form: SlotForm; label: string }[] = [
  { form: 'direct', label: 'a direct element' },
  { form: 'conditional', label: 'a root inside @if' },
  { form: 'container', label: 'a marked ng-container' },
];

let fixture: ComponentFixture<unknown>;

const trigger = (): HTMLElement => {
  const button = fixture.nativeElement.querySelector('.overlays-trigger') as HTMLElement | null;
  expect(button, 'the host template must render the modal trigger').not.toBeNull();
  return button!;
};

const settle = async (): Promise<void> => {
  await fixture.whenStable();
  await new Promise((resolve) => setTimeout(resolve, 0));
  fixture.detectChanges();
};

const openModal = async (): Promise<void> => {
  trigger().click();
  await settle();
};

const modalInstance = (): Record<string, unknown> => {
  const debug = fixture.debugElement.query(By.directive(DasarModal));
  expect(debug, 'the trigger must render a dasar-modal').not.toBeNull();
  const instance = debug.componentInstance as Record<string, unknown>;
  expect(instance, 'the modal debug element must expose its component instance').toBeTruthy();
  return instance;
};

const closeModal = async (): Promise<void> => {
  const instance = modalInstance();
  (instance['close'] as () => void).call(instance);
  await settle();
  expect(
    document.querySelector('dasar-modal'),
    'the modal must be gone before the next open, so only one modal is on the page',
  ).toBeNull();
};

const createHost = async (form: SlotForm): Promise<void> => {
  fixture = TestBed.createComponent(HOSTS[form]);
  fixture.detectChanges();
};

const setVisible = (visible: boolean): void => {
  const host = fixture.componentInstance as { visible?: WritableSignal<boolean> };
  expect(
    host.visible,
    'the conditional host must declare a visible signal, so the conditional can be driven',
  ).toBeTruthy();
  host.visible!.set(visible);
  fixture.detectChanges();
};

const sectionOf = (kind: SlotKind): HTMLElement | null =>
  document.querySelector(SECTIONS[kind].section) as HTMLElement | null;

const contentOf = (kind: SlotKind): HTMLElement | null =>
  document.querySelector(
    `${SECTIONS[kind].section} ${SECTIONS[kind].content}`,
  ) as HTMLElement | null;

describe('dasar-modal overlays slot projection', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DirectHost, ConditionalHost, ContainerHost],
    }).compileComponents();
  });

  afterEach(() => {
    document.querySelectorAll('dasar-modal').forEach((element) => element.remove());
  });

  for (const kind of Object.keys(SECTIONS) as SlotKind[]) {
    for (const { form, label } of FORMS) {
      it(`M13 projects the ${kind} slot from ${label}`, async () => {
        await createHost(form);
        await openModal();
        const section = sectionOf(kind);
        expect(
          section,
          `a content root from ${label} must render the ${SECTIONS[kind].section} section`,
        ).not.toBeNull();
        expect(
          contentOf(kind)?.textContent,
          `the supplied ${kind} content must land in ${SECTIONS[kind].section}, and not in another section`,
        ).toBe(SECTIONS[kind].text);
      });
    }
  }

  it('M13 keeps a marked ng-container close from drawing the built-in close button', async () => {
    await createHost('container');
    await openModal();
    expect(
      document.querySelector('.dasar-modal-close .dasar-button-native'),
      'a projected custom close keeps the close wrapper but replaces the built-in button',
    ).toBeNull();
  });

  for (const kind of Object.keys(SECTIONS) as SlotKind[]) {
    it(`M13 removes and restores the ${kind} slot content through its conditional`, async () => {
      await createHost('conditional');
      setVisible(true);
      await openModal();
      expect(
        contentOf(kind)?.textContent,
        `the visible conditional must supply the ${kind} content before it is removed`,
      ).toBe(SECTIONS[kind].text);

      await closeModal();
      setVisible(false);
      await openModal();
      expect(
        contentOf(kind),
        `a false conditional must remove the ${kind} content from ${SECTIONS[kind].section}`,
      ).toBeNull();

      await closeModal();
      setVisible(true);
      await openModal();
      expect(
        contentOf(kind)?.textContent,
        `turning the conditional back on must restore the ${kind} content in ${SECTIONS[kind].section}`,
      ).toBe(SECTIONS[kind].text);
    });
  }
});
