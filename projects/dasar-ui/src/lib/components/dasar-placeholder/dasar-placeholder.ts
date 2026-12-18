import { CommonModule } from '@angular/common';
import { Component, ContentChild, Directive, EventEmitter, HostBinding, Input, Output, ViewEncapsulation } from '@angular/core';
import { DasarButtonComponent, DasarButtonVariantType } from '../dasar-button/dasar-button';
import { DasarIconComponent } from '../dasar-icon/dasar-icon';

export type DasarPlaceholderVariant = 'empty' | 'error' | 'warning' | 'info';

@Directive({ selector: '[placeholder-actions]', standalone: true })
export class DasarPlaceholderActionsSlot {}

@Component({
  selector: 'dasar-placeholder',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './dasar-placeholder.html',
  styleUrls: ['./dasar-placeholder.scss'],
  imports: [CommonModule, DasarIconComponent, DasarButtonComponent],
})
export class DasarPlaceholder {
  @Input() variant: DasarPlaceholderVariant = 'empty';
  @Input() icon: string = '';
  @Input() title: string = '';
  @Input({ alias: 'heading-level' }) headingLevel: 1 | 2 | 3 | 4 | 5 | 6 = 3;
  @Input() description: string = '';
  @Input() code: string = '';
  @Input({ alias: 'action-label' }) actionLabel: string = '';
  @Input({ alias: 'action-icon' }) actionIcon: string = 'refresh';
  @Input({ alias: 'action-variant' }) actionVariant: DasarButtonVariantType = 'primary';
  @Input({ alias: 'min-height' }) @HostBinding('style.min-height') minHeight: string | null = null;

  @Output() action = new EventEmitter<void>();

  @ContentChild(DasarPlaceholderActionsSlot, { descendants: false }) providedActions?: DasarPlaceholderActionsSlot;

  @HostBinding('class.dasar-placeholder-host') readonly hostClass = true;

  @HostBinding('attr.role')
  get role(): string {
    return this.variant === 'error' || this.variant === 'warning' ? 'alert' : 'status';
  }

  get displayIcon(): string {
    return this.icon || {
      empty: 'inbox',
      error: 'alert-circle',
      warning: 'alert-triangle',
      info: 'info-circle',
    }[this.variant];
  }
}

export const DasarPlaceholderComponent = [DasarPlaceholder, DasarPlaceholderActionsSlot] as const;
