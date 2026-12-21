import { AfterViewInit, booleanAttribute, ChangeDetectorRef, Component, ElementRef, EventEmitter, HostBinding, inject, Input, numberAttribute, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild, ViewEncapsulation } from '@angular/core';
import { DasarButton } from '../dasar-button/dasar-button';
import { DasarIcon } from '../dasar-icon/dasar-icon';
import { DasarTooltip, DasarTooltipAppearanceType, DasarTooltipPlacementType } from '../dasar-tooltip/dasar-tooltip';
import { StyleType } from '../../models/type.model';

export type DasarEllipsisModeType = 'end' | 'middle' | 'start';

@Component({
  selector: 'dasar-ellipsis',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './dasar-ellipsis.html',
  styleUrls: ['./dasar-ellipsis.scss'],
  imports: [DasarTooltip, DasarButton, DasarIcon],
})
export class DasarEllipsis implements AfterViewInit, OnChanges, OnDestroy {
  @Input() text: string = '';
  @Input() lines: number = 1;
  @Input({ alias: 'max-chars' }) maxChars: number | null = null;
  @Input() mode: DasarEllipsisModeType = 'end';
  @Input({ alias: 'keep-start', transform: numberAttribute }) keepStart: number = 14;
  @Input({ alias: 'keep-end', transform: numberAttribute }) keepEnd: number = 10;
  @Input() symbol: string = '…';
  @Input({ transform: booleanAttribute }) underline: boolean = false;
  @Input({ transform: booleanAttribute }) tooltip: boolean = true;
  @Input({ alias: 'tooltip-arrow', transform: booleanAttribute }) tooltipArrow: boolean = true;
  @Input({ alias: 'tooltip-placement' }) placement: DasarTooltipPlacementType = 'top';
  @Input({ alias: 'tooltip-appearance' }) tooltipAppearance: DasarTooltipAppearanceType | undefined = undefined;
  @Input({ alias: 'tooltip-background' }) tooltipBackground: string = '';
  @Input({ alias: 'tooltip-color' }) tooltipColor: string = '';
  @Input({ alias: 'tooltip-disabled', transform: booleanAttribute }) tooltipDisabled: boolean = false;
  @Input({ transform: booleanAttribute }) expandable: boolean = false;
  @Input({ transform: booleanAttribute }) copyable: boolean = false;

  @Output() truncationChange = new EventEmitter<boolean>();

  @HostBinding('class.dasar-ellipsis-host') readonly hostClass = true;
  @HostBinding('attr.role') readonly role = 'none';
  @ViewChild('content') private content?: ElementRef<HTMLElement>;

  truncated = false;
  expanded = false;
  copied = false;

  private readonly changeDetector = inject(ChangeDetectorRef);
  private observer?: ResizeObserver;
  private copyTimer?: ReturnType<typeof setTimeout>;
  private destroyed = false;

  get tooltipStyle(): StyleType {
    return {
      '--dasar-tooltip-elevated-bg': this.tooltipBackground || null,
      '--dasar-tooltip-borderless-bg': this.tooltipBackground || null,
      '--dasar-tooltip-elevated-fg': this.tooltipColor || null,
      '--dasar-tooltip-borderless-fg': this.tooltipColor || null,
    };
  }

  get characterLimit(): number | null {
    return this.maxChars === null ? null : Math.max(0, Math.floor(this.maxChars));
  }

  get characterTruncated(): boolean {
    return this.mode === 'end' && this.characterLimit !== null && this.text.length > this.characterLimit;
  }

  get isSliced(): boolean {
    if (this.expanded) return false;
    if (this.mode === 'middle') {
      return this.text.length > this.keepStart + this.keepEnd + this.symbol.length;
    }
    if (this.mode === 'start') {
      return this.text.length > this.keepEnd + this.symbol.length;
    }
    return this.characterTruncated;
  }

  get isTooltipEnabled(): boolean {
    return this.tooltip && !this.tooltipDisabled;
  }

  get displayText(): string {
    if (this.expanded) return this.text;
    if (this.mode === 'middle' && this.isSliced) {
      const endSlice = this.keepEnd > 0 ? this.text.slice(-this.keepEnd) : '';
      return this.text.slice(0, this.keepStart) + this.symbol + endSlice;
    }
    if (this.mode === 'start' && this.isSliced) {
      const endSlice = this.keepEnd > 0 ? this.text.slice(-this.keepEnd) : '';
      return this.symbol + endSlice;
    }
    return this.characterTruncated ? this.text.slice(0, this.characterLimit!) + '...' : this.text;
  }

  ngAfterViewInit(): void {
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => this.measure());
      const element = this.content!.nativeElement;
      this.observer.observe(element);
      if (element.parentElement) {
        this.observer.observe(element.parentElement);
      }
    }
    this.scheduleMeasurement();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['text']) {
      this.copied = false;
      if (this.copyTimer) {
        clearTimeout(this.copyTimer);
      }
    }
    if (changes['text'] || changes['mode'] || changes['lines']) {
      this.expanded = false;
    }
    this.scheduleMeasurement();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.observer?.disconnect();
    if (this.copyTimer) {
      clearTimeout(this.copyTimer);
    }
  }

  focusContent(): void {
    if (!this.underline || !this.truncated || !this.isTooltipEnabled) return;
    this.content?.nativeElement.focus();
  }

  toggleExpand(event: Event): void {
    event.stopPropagation();
    this.expanded = !this.expanded;
    this.scheduleMeasurement();
  }

  async copyText(event: Event): Promise<void> {
    event.stopPropagation();
    const text = this.text;
    try {
      if (!navigator.clipboard) return;
      await navigator.clipboard.writeText(text);
      if (this.destroyed || this.text !== text) return;
      this.copied = true;
      if (this.copyTimer) {
        clearTimeout(this.copyTimer);
      }
      this.copyTimer = setTimeout(() => {
        if (!this.destroyed) {
          this.copied = false;
          this.changeDetector.detectChanges();
        }
      }, 1500);
      this.changeDetector.detectChanges();
    } catch {
      // Clipboard access can fail in restricted contexts
    }
  }

  private scheduleMeasurement(): void {
    // Input changes must reach the DOM before overflow can be measured
    queueMicrotask(() => this.measure());
  }

  private measure(): void {
    if (this.destroyed || !this.content) return;
    const element = this.content.nativeElement;
    const isMultiline = !this.expanded && this.mode === 'end' && this.lines > 1;
    const overflowing = isMultiline
      ? element.scrollHeight > element.clientHeight + 1
      : element.scrollWidth > element.clientWidth + 1;
    const truncated = !this.expanded && (this.isSliced || overflowing);
    if (this.truncated !== truncated) {
      this.truncated = truncated;
      this.truncationChange.emit(truncated);
      this.changeDetector.detectChanges();
    }
  }
}

export const DasarEllipsisComponent = [DasarEllipsis] as const;
