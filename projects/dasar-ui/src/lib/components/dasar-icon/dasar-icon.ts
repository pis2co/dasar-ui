import {
  ViewEncapsulation,
  ChangeDetectorRef,
  booleanAttribute,
  HostBinding,
  Component,
  inject,
  OnInit,
  Input,
  isDevMode,
} from '@angular/core';
import { DASAR_THEME_PROVIDER } from '../dasar-theme-provider/dasar-theme-provider';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DasarThemeService } from '../../services/theme.service';
import { ClassType, ScaleAttributeType, StyleType } from '../../models/type.model';
import { resolveThemeDefault } from '../../utils/common';
import { ICON_REGISTRY } from './dasar-icon.registry';
import { CommonModule } from '@angular/common';

export type DasarIconSizeType = ScaleAttributeType | number;

export interface DasarIconConfig {
  size?: DasarIconSizeType;
  stroke?: number;
  fluid?: boolean;
  color?: string;
  name?: string;
  iconClass?: ClassType;
  iconStyle?: StyleType;
}

@Component({
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['./dasar-icon.scss'],
  templateUrl: './dasar-icon.html',
  imports: [CommonModule],
  selector: 'dasar-icon',
  standalone: true,
})
export class DasarIcon implements OnInit {
  private themeProvider = inject(DASAR_THEME_PROVIDER, { optional: true });
  private themeService = inject(DasarThemeService, { optional: true });
  private readonly cdr = inject(ChangeDetectorRef);
  private sanitizer = inject(DomSanitizer);
  private readonly warnedNames = new Set<string>();

  @Input({ transform: booleanAttribute }) fluid = resolveThemeDefault(
    'icon',
    'fluid',
    false,
    this.themeProvider,
    this.themeService,
  );
  @Input() size = resolveThemeDefault('icon', 'size', 'md', this.themeProvider, this.themeService);
  private colorValue = resolveThemeDefault(
    'icon',
    'color',
    undefined,
    this.themeProvider,
    this.themeService,
  );
  @Input()
  set color(value: string) {
    this.colorValue = value;
  }
  get color(): string {
    return this.colorValue === undefined
      ? resolveThemeDefault('icon', 'color', 'currentColor', this.themeProvider, this.themeService)
      : this.colorValue;
  }
  private strokeValue = resolveThemeDefault(
    'icon',
    'stroke',
    undefined,
    this.themeProvider,
    this.themeService,
  );
  @Input()
  set stroke(value: number) {
    this.strokeValue = value;
  }
  get stroke(): number {
    return this.strokeValue === undefined
      ? resolveThemeDefault('icon', 'stroke', 2, this.themeProvider, this.themeService)
      : this.strokeValue;
  }
  @Input() name = resolveThemeDefault('icon', 'name', '', this.themeProvider, this.themeService);
  @Input() label = '';
  @Input('icon-class') iconClass = resolveThemeDefault(
    'icon',
    'iconClass',
    null as ClassType,
    this.themeProvider,
    this.themeService,
  );
  @Input('icon-style') iconStyle = resolveThemeDefault(
    'icon',
    'iconStyle',
    null as StyleType,
    this.themeProvider,
    this.themeService,
  );

  @HostBinding('class')
  get hostClasses(): string {
    return `dasar-icon size-${this.size}`;
  }
  get computedSize(): string | number {
    if (this.themeService?.newDesign() && !this.fluid) {
      switch (this.size) {
        case 'xs':
          return 12;
        case 'md':
          return 20;
        case 'lg':
          return 24;
        case 'xl':
          return 32;
        default:
          return typeof this.size === 'number' ? this.size : 16;
      }
    }
    switch (this.size) {
      case 'md':
        return 24;
      case 'lg':
        return 32;
      case 'xl':
        return 40;
      default:
        return typeof this.size === 'number' ? this.size : 16;
    }
  }
  get svgContent(): SafeHtml {
    const registry = ICON_REGISTRY;
    const nodes = Object.prototype.hasOwnProperty.call(registry, this.name)
      ? registry[this.name]
      : undefined;
    if (!nodes) {
      if (this.name && isDevMode() && !this.warnedNames.has(this.name)) {
        this.warnedNames.add(this.name);
        console.warn(`DasarIcon: unknown icon name "${this.name}"`);
      }
      return '';
    }
    const inner = nodes
      .map(([tag, attrs]) => {
        const attrsStr = Object.entries(attrs)
          .map(([k, v]) => `${k}="${escapeSvgAttribute(v)}"`)
          .join(' ');
        return `<${tag} ${attrsStr}/>`;
      })
      .join('');

    const accessibility = this.label
      ? `role="img" aria-label="${escapeSvgAttribute(this.label)}"`
      : 'aria-hidden="true"';
    const themeMarkers = [
      this.colorValue === undefined ? 'data-dasar-icon-theme-color' : '',
      this.strokeValue === undefined ? 'data-dasar-icon-theme-stroke' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const width = this.computedSize;
    const height = this.themeService?.newDesign() && !this.fluid ? width : +width - 4;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${escapeSvgAttribute(width)}" height="${escapeSvgAttribute(height)}" ${themeMarkers} viewBox="0 0 24 24" fill="none" color="${escapeSvgAttribute(this.color)}" stroke="${escapeSvgAttribute(this.color)}" stroke-width="${escapeSvgAttribute(this.stroke)}" stroke-linecap="round" stroke-linejoin="round" focusable="false" ${accessibility}>${inner}</svg>`;
    return this.sanitizer.bypassSecurityTrustHtml(svg);
  }
  ngOnInit(): void {}
}

export const DasarIconComponent = [DasarIcon] as const;

function escapeSvgAttribute(value: string | number): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
