import { AfterViewInit, booleanAttribute, ChangeDetectorRef, Component, ElementRef, HostBinding, inject, Input, OnChanges, OnDestroy, ViewChild, ViewEncapsulation } from '@angular/core';
import { DasarTooltip, DasarTooltipPlacementType } from '../dasar-tooltip/dasar-tooltip';

@Component({
  selector: 'dasar-ellipsis',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './dasar-ellipsis.html',
  styleUrls: ['./dasar-ellipsis.scss'],
  imports: [DasarTooltip],
})
export class DasarEllipsis implements AfterViewInit, OnChanges, OnDestroy {
  @Input() text: string = '';
  @Input() lines: number = 1;
  @Input({ alias: 'max-chars' }) maxChars: number | null = null;
  @Input({ transform: booleanAttribute }) underline: boolean = false;
  @Input({ alias: 'tooltip-placement' }) placement: DasarTooltipPlacementType = 'top';
  @Input({ alias: 'tooltip-disabled', transform: booleanAttribute }) tooltipDisabled: boolean = false;

  @HostBinding('class.dasar-ellipsis-host') readonly hostClass = true;
  @HostBinding('attr.role') readonly role = 'none';
  @ViewChild('content') private content?: ElementRef<HTMLElement>;

  truncated = false;

  private readonly changeDetector = inject(ChangeDetectorRef);
  private observer?: ResizeObserver;
  private destroyed = false;

  get characterLimit(): number | null {
    return this.maxChars === null ? null : Math.max(0, Math.floor(this.maxChars));
  }

  get characterTruncated(): boolean {
    return this.characterLimit !== null && this.text.length > this.characterLimit;
  }

  get displayText(): string {
    return this.characterTruncated ? this.text.slice(0, this.characterLimit!) + '...' : this.text;
  }

  ngAfterViewInit(): void {
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => this.measure());
      this.observer.observe(this.content!.nativeElement);
    }
    this.scheduleMeasurement();
  }

  ngOnChanges(): void {
    this.scheduleMeasurement();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.observer?.disconnect();
  }

  focusContent(): void {
    if (!this.underline || !this.truncated || this.tooltipDisabled) return;
    this.content?.nativeElement.focus();
  }

  private scheduleMeasurement(): void {
    // Input changes must reach the DOM before overflow can be measured
    queueMicrotask(() => this.measure());
  }

  private measure(): void {
    if (this.destroyed || !this.content) return;
    const element = this.content.nativeElement;
    const truncated = this.characterTruncated || (this.lines > 1
      ? element.scrollHeight > element.clientHeight
      : element.scrollWidth > element.clientWidth);
    if (this.truncated !== truncated) {
      this.truncated = truncated;
      this.changeDetector.detectChanges();
    }
  }
}

export const DasarEllipsisComponent = [DasarEllipsis] as const;
