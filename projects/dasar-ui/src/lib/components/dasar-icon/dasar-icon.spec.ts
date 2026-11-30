import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarIcon } from './dasar-icon';

@Component({
  selector: 'test-icon-host',
  standalone: true,
  imports: [DasarIcon],
  template: `<dasar-icon [name]="name" [color]="color" [stroke]="stroke" [size]="size"></dasar-icon>`,
})
class IconHost {
  name: any = '';
  color: any = 'currentColor';
  stroke: any = 2;
  size: any = 'md';
}

describe('DasarIcon', () => {
  let component: DasarIcon;
  let fixture: ComponentFixture<DasarIcon>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DasarIcon, IconHost],
    }).compileComponents();

    fixture = TestBed.createComponent(DasarIcon);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('svg content escaping', () => {
    const ATTRIBUTE_PAYLOAD = '" onload="injected';
    const ELEMENT_PAYLOAD = '"><marker id="injected"></marker>';

    let hostFixture: ComponentFixture<IconHost>;
    let host: IconHost;

    function assertSingleSafeSvg(): void {
      const root = hostFixture.nativeElement as HTMLElement;
      expect(root.querySelectorAll('svg').length).toBe(1);
      expect(root.querySelector('marker')).toBeNull();
      for (const el of Array.from(root.querySelectorAll('*'))) {
        for (const attr of Array.from(el.attributes)) {
          expect(attr.name.startsWith('on')).toBe(false);
        }
      }
    }

    beforeEach(() => {
      hostFixture = TestBed.createComponent(IconHost);
      host = hostFixture.componentInstance;
      host.name = 'a-b';
    });

    it('escapes a color that tries to add an event handler attribute', () => {
      host.color = `red${ATTRIBUTE_PAYLOAD}`;
      hostFixture.detectChanges();
      assertSingleSafeSvg();
    });

    it('escapes a color that tries to add a marker element', () => {
      host.color = `red${ELEMENT_PAYLOAD}`;
      hostFixture.detectChanges();
      assertSingleSafeSvg();
    });

    it('escapes a stroke that tries to add an event handler attribute', () => {
      host.stroke = `2${ATTRIBUTE_PAYLOAD}`;
      hostFixture.detectChanges();
      assertSingleSafeSvg();
    });

    it('escapes a stroke that tries to add a marker element', () => {
      host.stroke = `2${ELEMENT_PAYLOAD}`;
      hostFixture.detectChanges();
      assertSingleSafeSvg();
    });

    it('escapes a size that tries to add an event handler attribute', () => {
      host.size = `md${ATTRIBUTE_PAYLOAD}`;
      hostFixture.detectChanges();
      assertSingleSafeSvg();
    });

    it('escapes a size that tries to add a marker element', () => {
      host.size = `md${ELEMENT_PAYLOAD}`;
      hostFixture.detectChanges();
      assertSingleSafeSvg();
    });

    it('renders no icon and throws nothing for a name inherited from the prototype', () => {
      host.name = 'constructor';
      expect(() => hostFixture.detectChanges()).not.toThrow();
      expect(hostFixture.nativeElement.querySelector('svg')).toBeNull();
    });
  });

  describe('normal values', () => {
    function renderSvg(props: { color?: any; stroke?: any; size?: any }): SVGElement {
      const hostFixture = TestBed.createComponent(IconHost);
      const host = hostFixture.componentInstance;
      host.name = 'a-b';
      if (props.color !== undefined) host.color = props.color;
      if (props.stroke !== undefined) host.stroke = props.stroke;
      if (props.size !== undefined) host.size = props.size;
      hostFixture.detectChanges();
      return hostFixture.nativeElement.querySelector('svg');
    }

    it('keeps color values unchanged in the stroke attribute', () => {
      const colors = ['red', 'currentColor', 'rgb(10, 20, 30)', 'var(--dasar-theme-primary-color)'];
      for (const color of colors) {
        expect(renderSvg({ color }).getAttribute('stroke')).toBe(color);
      }
    });

    it('keeps a numeric stroke unchanged in the stroke-width attribute', () => {
      expect(renderSvg({ stroke: 3 }).getAttribute('stroke-width')).toBe('3');
    });

    it('keeps a numeric size unchanged in the width and height attributes', () => {
      const el = renderSvg({ size: 48 });
      expect(el.getAttribute('width')).toBe('48');
      expect(el.getAttribute('height')).toBe('44');
    });
  });
});
