import { Component, Type, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { DasarThemeService } from '../services/theme.service';
import { DasarAlert } from './dasar-alert/dasar-alert';
import { DasarButtonGroup } from './dasar-button-group/dasar-button-group';
import { DasarButton } from './dasar-button/dasar-button';
import { DasarCalendar } from './dasar-calendar/dasar-calendar';
import { DasarCard } from './dasar-card/dasar-card';
import { DasarCheckbox } from './dasar-checkbox/dasar-checkbox';
import { DasarChip } from './dasar-chip/dasar-chip';
import { DasarDatepicker } from './dasar-datepicker/dasar-datepicker';
import { DasarDrawerComponent } from './dasar-drawer/dasar-drawer';
import { DasarIcon } from './dasar-icon/dasar-icon';
import { DasarInput } from './dasar-input/dasar-input';
import { DasarList } from './dasar-list/dasar-list';
import { DasarMenuComponent } from './dasar-menu/dasar-menu';
import { DasarModal, DasarModalComponent } from './dasar-modal/dasar-modal';
import { DasarNumberInput } from './dasar-number-input/dasar-number-input';
import { DasarPagination } from './dasar-pagination/dasar-pagination';
import { DasarPin } from './dasar-pin/dasar-pin';
import { DasarRadio } from './dasar-radio/dasar-radio';
import { DasarSelect } from './dasar-select/dasar-select';
import { DasarSlider } from './dasar-slider/dasar-slider';
import { DasarSwitch } from './dasar-switch/dasar-switch';
import { DasarTable } from './dasar-table/dasar-table';
import { DasarTabs } from './dasar-tabs/dasar-tabs';
import { DasarTextarea } from './dasar-textarea/dasar-textarea';
import { DASAR_THEME_PROVIDER } from './dasar-theme-provider/dasar-theme-provider';
import { DasarToggle } from './dasar-toggle/dasar-toggle';
import { DasarTree } from './dasar-tree/dasar-tree';

/**
 * With the new design on, a component inside a card, modal, drawer or alert takes the parent's
 * radius and size. Order: own input, then parent, then app config, then default
 */
type Styled = { radius?: string; size?: string };

@Component({
  imports: [DasarCard, DasarButton],
  template: `<dasar-card radius="none" size="sm"><dasar-button></dasar-button></dasar-card>`,
})
class ButtonInCard {}
@Component({ imports: [DasarButton], template: `<dasar-button></dasar-button>` })
class ButtonAlone {}
@Component({
  imports: [DasarCard, DasarButtonGroup],
  template: `<dasar-card radius="none" size="sm"
    ><dasar-button-group></dasar-button-group
  ></dasar-card>`,
})
class ButtonGroupInCard {}
@Component({
  imports: [DasarButtonGroup],
  template: `<dasar-button-group></dasar-button-group>`,
})
class ButtonGroupAlone {}
@Component({
  imports: [DasarCard, DasarChip],
  template: `<dasar-card radius="none" size="sm"><dasar-chip></dasar-chip></dasar-card>`,
})
class ChipInCard {}
@Component({ imports: [DasarChip], template: `<dasar-chip></dasar-chip>` })
class ChipAlone {}
@Component({
  imports: [DasarCard, DasarInput],
  template: `<dasar-card radius="none" size="sm"><dasar-input></dasar-input></dasar-card>`,
})
class InputInCard {}
@Component({ imports: [DasarInput], template: `<dasar-input></dasar-input>` })
class InputAlone {}
@Component({
  imports: [DasarCard, DasarTextarea],
  template: `<dasar-card radius="none" size="sm"><dasar-textarea></dasar-textarea></dasar-card>`,
})
class TextareaInCard {}
@Component({ imports: [DasarTextarea], template: `<dasar-textarea></dasar-textarea>` })
class TextareaAlone {}
@Component({
  imports: [DasarCard, DasarNumberInput],
  template: `<dasar-card radius="none" size="sm"
    ><dasar-number-input></dasar-number-input
  ></dasar-card>`,
})
class NumberInputInCard {}
@Component({
  imports: [DasarNumberInput],
  template: `<dasar-number-input></dasar-number-input>`,
})
class NumberInputAlone {}
@Component({
  imports: [DasarCard, DasarPin],
  template: `<dasar-card radius="none" size="sm"><dasar-pin></dasar-pin></dasar-card>`,
})
class PinInCard {}
@Component({ imports: [DasarPin], template: `<dasar-pin></dasar-pin>` })
class PinAlone {}
@Component({
  imports: [DasarCard, DasarSelect],
  template: `<dasar-card radius="none" size="sm"><dasar-select></dasar-select></dasar-card>`,
})
class SelectInCard {}
@Component({ imports: [DasarSelect], template: `<dasar-select></dasar-select>` })
class SelectAlone {}
@Component({
  imports: [DasarCard, DasarDatepicker],
  template: `<dasar-card radius="none" size="sm"
    ><dasar-datepicker></dasar-datepicker
  ></dasar-card>`,
})
class DatepickerInCard {}
@Component({
  imports: [DasarDatepicker],
  template: `<dasar-datepicker></dasar-datepicker>`,
})
class DatepickerAlone {}
@Component({
  imports: [DasarCard, DasarCalendar],
  template: `<dasar-card radius="none" size="sm"><dasar-calendar></dasar-calendar></dasar-card>`,
})
class CalendarInCard {}
@Component({ imports: [DasarCalendar], template: `<dasar-calendar></dasar-calendar>` })
class CalendarAlone {}
@Component({
  imports: [DasarCard, DasarCheckbox],
  template: `<dasar-card radius="none" size="sm"><dasar-checkbox></dasar-checkbox></dasar-card>`,
})
class CheckboxInCard {}
@Component({ imports: [DasarCheckbox], template: `<dasar-checkbox></dasar-checkbox>` })
class CheckboxAlone {}
@Component({
  imports: [DasarCard, DasarRadio],
  template: `<dasar-card radius="none" size="sm"><dasar-radio></dasar-radio></dasar-card>`,
})
class RadioInCard {}
@Component({ imports: [DasarRadio], template: `<dasar-radio></dasar-radio>` })
class RadioAlone {}
@Component({
  imports: [DasarCard, DasarSwitch],
  template: `<dasar-card radius="none" size="sm"><dasar-switch></dasar-switch></dasar-card>`,
})
class SwitchInCard {}
@Component({ imports: [DasarSwitch], template: `<dasar-switch></dasar-switch>` })
class SwitchAlone {}
@Component({
  imports: [DasarCard, DasarSlider],
  template: `<dasar-card radius="none" size="sm"><dasar-slider></dasar-slider></dasar-card>`,
})
class SliderInCard {}
@Component({ imports: [DasarSlider], template: `<dasar-slider></dasar-slider>` })
class SliderAlone {}
@Component({
  imports: [DasarCard, DasarToggle],
  template: `<dasar-card radius="none" size="sm"><dasar-toggle></dasar-toggle></dasar-card>`,
})
class ToggleInCard {}
@Component({ imports: [DasarToggle], template: `<dasar-toggle></dasar-toggle>` })
class ToggleAlone {}
@Component({
  imports: [DasarCard, DasarTabs],
  template: `<dasar-card radius="none" size="sm"><dasar-tabs></dasar-tabs></dasar-card>`,
})
class TabsInCard {}
@Component({ imports: [DasarTabs], template: `<dasar-tabs></dasar-tabs>` })
class TabsAlone {}
@Component({
  imports: [DasarCard, DasarList],
  template: `<dasar-card radius="none" size="sm"><dasar-list></dasar-list></dasar-card>`,
})
class ListInCard {}
@Component({ imports: [DasarList], template: `<dasar-list></dasar-list>` })
class ListAlone {}
@Component({
  imports: [DasarCard, DasarTable],
  template: `<dasar-card radius="none" size="sm"><dasar-table></dasar-table></dasar-card>`,
})
class TableInCard {}
@Component({ imports: [DasarTable], template: `<dasar-table></dasar-table>` })
class TableAlone {}
@Component({
  imports: [DasarCard, DasarTree],
  template: `<dasar-card radius="none" size="sm"><dasar-tree></dasar-tree></dasar-card>`,
})
class TreeInCard {}
@Component({ imports: [DasarTree], template: `<dasar-tree></dasar-tree>` })
class TreeAlone {}
@Component({
  imports: [DasarCard, DasarPagination],
  template: `<dasar-card radius="none" size="sm"
    ><dasar-pagination></dasar-pagination
  ></dasar-card>`,
})
class PaginationInCard {}
@Component({
  imports: [DasarPagination],
  template: `<dasar-pagination></dasar-pagination>`,
})
class PaginationAlone {}
@Component({
  imports: [DasarCard, DasarIcon],
  template: `<dasar-card radius="none" size="sm"><dasar-icon name="x"></dasar-icon></dasar-card>`,
})
class IconInCard {}
@Component({ imports: [DasarIcon], template: `<dasar-icon name="x"></dasar-icon>` })
class IconAlone {}

const FOLLOWERS: [string, Type<unknown>, Type<unknown>, Type<unknown>, ('radius' | 'size')[]][] = [
  ['button', DasarButton, ButtonInCard, ButtonAlone, ['radius', 'size']],
  ['button group', DasarButtonGroup, ButtonGroupInCard, ButtonGroupAlone, ['radius']],
  ['chip', DasarChip, ChipInCard, ChipAlone, ['radius', 'size']],
  ['input', DasarInput, InputInCard, InputAlone, ['radius', 'size']],
  ['textarea', DasarTextarea, TextareaInCard, TextareaAlone, ['radius', 'size']],
  ['number input', DasarNumberInput, NumberInputInCard, NumberInputAlone, ['radius', 'size']],
  ['pin', DasarPin, PinInCard, PinAlone, ['radius', 'size']],
  ['select', DasarSelect, SelectInCard, SelectAlone, ['radius', 'size']],
  ['datepicker', DasarDatepicker, DatepickerInCard, DatepickerAlone, ['radius', 'size']],
  ['calendar', DasarCalendar, CalendarInCard, CalendarAlone, ['radius', 'size']],
  ['checkbox', DasarCheckbox, CheckboxInCard, CheckboxAlone, ['size']],
  ['radio', DasarRadio, RadioInCard, RadioAlone, ['size']],
  ['switch', DasarSwitch, SwitchInCard, SwitchAlone, ['size']],
  ['slider', DasarSlider, SliderInCard, SliderAlone, ['size']],
  ['toggle', DasarToggle, ToggleInCard, ToggleAlone, ['radius', 'size']],
  ['tabs', DasarTabs, TabsInCard, TabsAlone, ['radius', 'size']],
  ['list', DasarList, ListInCard, ListAlone, ['radius', 'size']],
  ['table', DasarTable, TableInCard, TableAlone, ['radius', 'size']],
  ['tree', DasarTree, TreeInCard, TreeAlone, ['size']],
  ['pagination', DasarPagination, PaginationInCard, PaginationAlone, ['radius', 'size']],
];

const setDesign = (on: boolean): void => TestBed.inject(DasarThemeService).setNewDesign(on);

const settle = async (fixture: ComponentFixture<unknown>): Promise<void> => {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
};

const render = async <T>(host: Type<T>, design = true): Promise<ComponentFixture<T>> => {
  setDesign(design);
  const fixture = TestBed.createComponent(host);
  document.body.appendChild(fixture.nativeElement);
  await settle(fixture);
  return fixture;
};

const find = <T = Styled>(fixture: ComponentFixture<unknown>, type: Type<unknown>): T =>
  fixture.debugElement.query(By.directive(type)).componentInstance as T;

describe('components follow their parent', () => {
  afterEach(() => {
    TestBed.inject(DasarThemeService).setNewDesign(false);
    TestBed.resetTestingModule();
    document.body.innerHTML = '';
  });

  for (const [name, type, InCard, Alone, keys] of FOLLOWERS) {
    it(`${name} takes the card ${keys.join(' and ')} with the design on`, async () => {
      const child = find(await render(InCard), type);
      for (const key of keys) {
        expect(child[key], key).toBe(key === 'radius' ? 'none' : 'sm');
      }
    });

    it(`${name} is unchanged with the design off`, async () => {
      const lone = find(await render(Alone, false), type);
      const expected = keys.map((key) => lone[key]);
      TestBed.resetTestingModule();
      document.body.innerHTML = '';
      const child = find(await render(InCard, false), type);
      expect(keys.map((key) => child[key])).toEqual(expected);
    });
  }

  // The menu panel opens from a trigger, so it needs its own setup
  @Component({
    imports: [DasarCard, DasarMenuComponent],
    template: `<dasar-card radius="none" size="sm"
      ><button class="launch" [dasarMenuTrigger]="tpl">Open</button
      ><ng-template #tpl><dasar-menu [items]="items"></dasar-menu></ng-template
    ></dasar-card>`,
  })
  class MenuInCard {
    items = [{ label: 'One', value: 1 }];
  }

  for (const design of [true, false]) {
    it(`menu ${design ? 'takes' : 'does not take'} the card radius and size with the design ${design ? 'on' : 'off'}`, async () => {
      const fixture = await render(MenuInCard, design);
      fixture.nativeElement.querySelector('.launch').click();
      await new Promise((resolve) => setTimeout(resolve, 60));
      await settle(fixture);
      const classes = document.querySelector('.dasar-menu-panel')!.className;
      expect(classes.includes('radius-none')).toBe(design);
      expect(classes.includes('size-sm')).toBe(design);
    });
  }

  @Component({
    imports: [DasarCard, DasarButton],
    template: `<dasar-card [radius]="$any(radius())" [size]="$any(size())"
      ><dasar-button class="a">a</dasar-button
      ><dasar-button class="b" radius="md" size="lg">b</dasar-button></dasar-card
    >`,
  })
  class Live {
    radius = signal<'none' | 'full' | undefined>('none');
    size = signal<'sm' | 'lg' | undefined>('sm');
  }

  const buttons = (fixture: ComponentFixture<unknown>): DasarButton[] =>
    fixture.debugElement
      .queryAll(By.directive(DasarButton))
      .map((element) => element.componentInstance as DasarButton);

  it('keeps the value a child sets itself', async () => {
    const [, own] = buttons(await render(Live));
    expect([own.radius, own.size]).toEqual(['md', 'lg']);
  });

  it('redraws the child when the parent value changes', async () => {
    const fixture = await render(Live);
    fixture.componentInstance.radius.set('full');
    fixture.componentInstance.size.set('lg');
    await settle(fixture);
    const classes = fixture.nativeElement.querySelector('.a .dasar-button-native').className;
    expect(classes).toContain('radius-full');
    expect(classes).toContain('size-lg');
  });

  it('redraws the child when the design is switched while shown', async () => {
    const fixture = await render(Live, false);
    const native = () => fixture.nativeElement.querySelector('.a .dasar-button-native').className;
    expect(native()).toContain('radius-md');
    setDesign(true);
    await settle(fixture);
    expect(native()).toContain('radius-none');
    setDesign(false);
    await settle(fixture);
    expect(native()).toContain('radius-md');
  });

  it('passes nothing when the parent sets nothing, so app config applies', async () => {
    @Component({
      imports: [DasarCard, DasarButton],
      template: `<dasar-card><dasar-button>a</dasar-button></dasar-card>`,
    })
    class Host {}
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DASAR_THEME_PROVIDER,
          useValue: { componentConfig: { button: { radius: 'full' } } },
        },
      ],
    });
    expect(buttons(await render(Host))[0].radius).toBe('full');
  });

  it('passes the parent app config, over the child app config', async () => {
    @Component({
      imports: [DasarCard, DasarButton],
      template: `<dasar-card><dasar-button>a</dasar-button></dasar-card>`,
    })
    class Host {}
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DASAR_THEME_PROVIDER,
          useValue: { componentConfig: { card: { radius: 'xl' }, button: { radius: 'full' } } },
        },
      ],
    });
    expect(buttons(await render(Host))[0].radius).toBe('xl');
  });

  it('uses the nearest parent, and a parent with no value passes the outer one on', async () => {
    @Component({
      imports: [DasarCard, DasarButton],
      template: `<dasar-card radius="none" size="sm"
        ><dasar-card><dasar-button>a</dasar-button></dasar-card
        ><dasar-card radius="full"><dasar-button>b</dasar-button></dasar-card></dasar-card
      >`,
    })
    class Host {}
    const [through, nearest] = buttons(await render(Host));
    expect([through.radius, through.size]).toEqual(['none', 'sm']);
    expect([nearest.radius, nearest.size]).toEqual(['full', 'sm']);
  });

  it('modal passes both to its footer button', async () => {
    @Component({
      imports: [DasarModalComponent, DasarButton],
      template: `<button class="launch" [dasarModalTrigger]="tpl">Open</button
        ><ng-template #tpl
          ><dasar-modal radius="none" size="sm"
            ><div action-slot><dasar-button class="a">a</dasar-button></div></dasar-modal
          ></ng-template
        >`,
    })
    class Host {}
    const fixture = await render(Host);
    (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.launch')!.click();
    await new Promise((resolve) => setTimeout(resolve, 60));
    await settle(fixture);
    const classes = document.querySelector('.a .dasar-button-native')!.className;
    expect(classes).toContain('radius-none');
    expect(classes).toContain('size-sm');
  });

  it('alert passes radius only', async () => {
    @Component({
      imports: [DasarAlert, DasarButton],
      template: `<dasar-alert radius="none" title="T"><dasar-button>a</dasar-button></dasar-alert>`,
    })
    class Host {}
    const [child] = buttons(await render(Host));
    expect([child.radius, child.size]).toEqual(['none', 'md']);
  });

  it('drawer passes its new radius and size, including to its close button', async () => {
    @Component({
      imports: [DasarDrawerComponent, DasarButton],
      template: `<dasar-drawer [show]="true" label="T" radius="full" size="sm"
        ><div action-slot><dasar-button class="a">a</dasar-button></div></dasar-drawer
      >`,
    })
    class Host {}
    const fixture = await render(Host);
    await new Promise((resolve) => setTimeout(resolve, 60));
    await settle(fixture);
    const classes = (selector: string) => document.querySelector(selector)!.className;
    expect(classes('.a .dasar-button-native')).toContain('radius-full');
    expect(classes('.a .dasar-button-native')).toContain('size-sm');
    expect(classes('.dasar-drawer-close .dasar-button-native')).toContain('size-sm');
    expect(classes('.dasar-drawer-container')).toContain('radius-full');
  });

  it('drawer sets no radius class and passes nothing by default', async () => {
    @Component({
      imports: [DasarDrawerComponent, DasarButton],
      template: `<dasar-drawer [show]="true" label="T"
        ><div action-slot><dasar-button class="a">a</dasar-button></div></dasar-drawer
      >`,
    })
    class Host {}
    const fixture = await render(Host);
    await new Promise((resolve) => setTimeout(resolve, 60));
    await settle(fixture);
    expect(document.querySelector('.dasar-drawer-container')!.className).not.toMatch(/radius-/);
    expect(document.querySelector('.a .dasar-button-native')!.className).toContain('radius-md');
  });

  it('leaves a button group in charge of its own buttons, and lets the rest follow', async () => {
    @Component({
      imports: [DasarCard, DasarButtonGroup, DasarButton],
      template: `<dasar-card [size]="size()"
        ><dasar-button-group size="lg"><dasar-button>a</dasar-button></dasar-button-group
        ><dasar-button-group><dasar-button>b</dasar-button></dasar-button-group></dasar-card
      >`,
    })
    class Host {
      size = signal<'sm' | 'md'>('sm');
    }
    const fixture = await render(Host);
    const sizes = () => buttons(fixture).map((button) => button.size);
    expect(sizes()).toEqual(['lg', 'sm']);
    fixture.componentInstance.size.set('md');
    await settle(fixture);
    expect(sizes()).toEqual(['lg', 'md']);
  });

  it('works when a test double stands in for the theme service', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: DasarThemeService, useValue: { rawThemeVariable: () => null } }],
    });
    const button = TestBed.createComponent(DasarButton).componentInstance;
    expect([button.radius, button.size]).toEqual(['md', 'md']);
    TestBed.resetTestingModule();
  });

  it('leaves icons alone', async () => {
    const lone = find(await render(IconAlone), DasarIcon);
    const expected = lone.size;
    TestBed.resetTestingModule();
    document.body.innerHTML = '';
    const icon = find(await render(IconInCard), DasarIcon);
    expect(icon.size).toBe(expected);
  });
});
