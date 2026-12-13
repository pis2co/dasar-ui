import { Component } from '@angular/core';
import { DasarAlertComponent, DasarComponentConfig, DasarThemeConfig, DasarThemeProviderComponent } from 'dasar-ui';

@Component({
  templateUrl: './theme-provider-scoped.example.html',
  selector: 'app-theme-provider-scoped-example',
  imports: [DasarAlertComponent, DasarThemeProviderComponent],
  standalone: true,
})
export class ThemeProviderScopedExample {
  protected componentConfig: DasarComponentConfig = {
    alert: { closeable: true },
  };

  protected tokenConfig: DasarThemeConfig['tokens'] = {
    light: { alert: { radius: '16px' } },
  };
}
