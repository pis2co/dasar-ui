import { Component } from '@angular/core';
import {
  DasarButtonComponent,
  DasarCardComponent,
  DasarChipComponent,
  DasarInputComponent,
  DasarThemeConfig,
  DasarThemeProviderComponent,
} from 'dasar-ui';

@Component({
  templateUrl: './theming-surface-tokens.example.html',
  selector: 'app-theming-surface-tokens-example',
  imports: [
    DasarThemeProviderComponent,
    DasarButtonComponent,
    DasarCardComponent,
    DasarChipComponent,
    DasarInputComponent,
  ],
  standalone: true,
})
export class ThemingSurfaceTokensExample {
  public violet: DasarThemeConfig['tokens'] = {
    light: {
      common: {
        primaryColor: '#7c3aed',
        bgWindowColor: '#f5f3ff',
        bgDefaultColor: '#ffffff',
        bgSurfaceColor: '#ede9fe',
        bgHoverColor: '#ddd6fe',
        textPrimaryColor: '#2e1065',
        textSecondaryColor: '#5b21b6',
        borderSubtleColor: '#c4b5fd',
      },
    },
    dark: {
      common: {
        primaryColor: '#a78bfa',
        bgWindowColor: '#1e1033',
        bgDefaultColor: '#2a1748',
        bgSurfaceColor: '#3b2266',
        bgHoverColor: '#4c2e80',
        textPrimaryColor: '#f5f3ff',
        textSecondaryColor: '#ddd6fe',
        borderSubtleColor: '#5b21b6',
      },
    },
  };

  public sand: DasarThemeConfig['tokens'] = {
    light: {
      common: {
        primaryColor: '#b45309',
        bgWindowColor: '#fbf7f0',
        bgDefaultColor: '#fffdf8',
        bgSurfaceColor: '#f5ecdc',
        bgHoverColor: '#ecdfc4',
        textPrimaryColor: '#3b2a14',
        textSecondaryColor: '#7a5c32',
        borderSubtleColor: '#dccaa6',
      },
    },
    dark: {
      common: {
        primaryColor: '#fbbf24',
        bgWindowColor: '#241b0f',
        bgDefaultColor: '#33261a',
        bgSurfaceColor: '#463425',
        bgHoverColor: '#5a442f',
        textPrimaryColor: '#fbf7f0',
        textSecondaryColor: '#ecdfc4',
        borderSubtleColor: '#7a5c32',
      },
    },
  };
}
