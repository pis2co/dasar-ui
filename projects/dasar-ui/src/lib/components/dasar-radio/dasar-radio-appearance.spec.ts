import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DasarRadio } from './dasar-radio';
import { DasarRadioGroup } from '../dasar-radio-group/dasar-radio-group';

@Component({
  standalone: true,
  imports: [DasarRadioGroup, DasarRadio],
  template: `
    <dasar-radio-group value="a">
      <dasar-radio checked-value="a">Option A</dasar-radio>
      <dasar-radio checked-value="b">Option B</dasar-radio>
    </dasar-radio-group>
  `,
})
class RadioAppearanceHost {}

describe('radio appearance visibility', () => {
  it('case 1 keeps grouped circles outside ancestors hidden by an opacity: 0 rule', async () => {
    await TestBed.configureTestingModule({ imports: [RadioAppearanceHost] }).compileComponents();
    const fixture = TestBed.createComponent(RadioAppearanceHost);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    const circles = Array.from(root.querySelectorAll('.dasar-radio-circle'));
    expect(circles.length).toBe(2);

    // CSSOM retains the compiled declarations even when jsdom cannot resolve tokens
    const hiddenRules = Array.from(document.styleSheets).flatMap((sheet) =>
      Array.from(sheet.cssRules).filter((rule): rule is CSSStyleRule =>
        'selectorText' in rule && 'style' in rule &&
        (rule as CSSStyleRule).style.getPropertyValue('opacity').trim() === '0',
      ),
    );
    // The standalone input keeps its hiding rule. The grouped button must not match any rule like it
    expect(hiddenRules.some((rule) => rule.selectorText === 'input.dasar-radio-native')).toBe(true);

    const hiddenAncestors: string[] = [];
    for (const circle of circles) {
      for (let ancestor = circle.parentElement; ancestor; ancestor = ancestor.parentElement) {
        const matchingRules = hiddenRules.filter((rule) => ancestor.matches(rule.selectorText));
        if (getComputedStyle(ancestor).opacity === '0' || matchingRules.length > 0) {
          hiddenAncestors.push(`${ancestor.tagName.toLowerCase()}.${ancestor.className}: ` +
            matchingRules.map((rule) => `${rule.selectorText} { opacity: 0 }`).join(', '));
        }
      }
    }
    expect(hiddenAncestors).toEqual([]);
  });
});
