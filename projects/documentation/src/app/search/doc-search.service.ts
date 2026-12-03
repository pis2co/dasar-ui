import { Injectable, signal } from '@angular/core';
import type { DocsSearchEntry } from '../docs-search.generated';

const RECENT_KEY = 'dasar-docs-recent';
const RECENT_MAX = 5;

/** Opens the search dialog from the top bar button and from the keyboard, and keeps recent hits */
@Injectable({ providedIn: 'root' })
export class DocSearchService {
  readonly open = signal(false);
  readonly recent = signal<DocsSearchEntry[]>(this.read());

  show(): void {
    this.open.set(true);
  }

  remember(entry: DocsSearchEntry): void {
    const next = [
      entry,
      ...this.recent().filter((item) => !(item.k === entry.k && item.l === entry.l)),
    ].slice(0, RECENT_MAX);
    this.recent.set(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // A browser that blocks storage still searches, it only forgets the recent hits
    }
  }

  private read(): DocsSearchEntry[] {
    try {
      const saved = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
      return Array.isArray(saved) ? saved.slice(0, RECENT_MAX) : [];
    } catch {
      return [];
    }
  }
}
