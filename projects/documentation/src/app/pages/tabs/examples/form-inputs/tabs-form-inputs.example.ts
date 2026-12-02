import { Component, signal } from '@angular/core';
import {
  DasarTabsComponent,
  DasarInputComponent,
  DasarTextareaComponent,
  DasarNumberInputComponent,
  DasarSelectComponent,
  DasarSelectOption,
  DasarDatepickerComponent,
  DasarCheckboxComponent,
  DasarCheckboxGroupComponent,
  DasarRadioComponent,
  DasarRadioGroupComponent,
  DasarSwitchComponent,
  DasarSliderComponent,
  DasarPinComponent,
} from 'dasar-ui';

@Component({
  templateUrl: './tabs-form-inputs.example.html',
  selector: 'app-tabs-form-inputs-example',
  imports: [
    DasarTabsComponent,
    DasarInputComponent,
    DasarTextareaComponent,
    DasarNumberInputComponent,
    DasarSelectComponent,
    DasarDatepickerComponent,
    DasarCheckboxComponent,
    DasarCheckboxGroupComponent,
    DasarRadioComponent,
    DasarRadioGroupComponent,
    DasarSwitchComponent,
    DasarSliderComponent,
    DasarPinComponent,
  ],
  standalone: true,
})
export class TabsFormInputsExample {
  protected active = signal(0);
  protected notify = signal(true);
  protected options: DasarSelectOption[] = [
    { label: 'Indonesia', value: 'id' },
    { label: 'Japan', value: 'jp' },
    { label: 'Germany', value: 'de' },
  ];
}
