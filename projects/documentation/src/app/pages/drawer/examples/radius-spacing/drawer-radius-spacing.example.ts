import { Component, signal } from '@angular/core';
import { DasarButtonComponent, DasarDrawerComponent } from 'dasar-ui';

type Radius = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
type Spacing = 'relaxed' | 'compact';

@Component({
  templateUrl: './drawer-radius-spacing.example.html',
  selector: 'app-drawer-radius-spacing-example',
  imports: [DasarDrawerComponent, DasarButtonComponent],
  standalone: true,
})
export class DrawerRadiusSpacingExample {
  protected radii: Radius[] = ['none', 'xs', 'sm', 'md', 'lg', 'xl', 'full'];
  protected spacings: Spacing[] = ['relaxed', 'compact'];
  protected radius = signal<Radius>('lg');
  protected spacing = signal<Spacing>('relaxed');
  protected show = signal(false);

  protected open(change: { radius?: Radius; spacing?: Spacing }) {
    if (change.radius) this.radius.set(change.radius);
    if (change.spacing) this.spacing.set(change.spacing);
    this.show.set(true);
  }
}
