import { Component, signal } from '@angular/core';
import {
  DasarCardComponent,
  DasarButtonComponent,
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
  templateUrl: './card-form-inputs.example.html',
  selector: 'app-card-form-inputs-example',
  imports: [
    DasarCardComponent,
    DasarButtonComponent,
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
export class CardFormInputsExample {
  protected notify = signal(true);
  protected options: DasarSelectOption[] = [
    { label: 'Indonesia', value: 'id' },
    { label: 'Japan', value: 'jp' },
    { label: 'Germany', value: 'de' },
  ];
}
