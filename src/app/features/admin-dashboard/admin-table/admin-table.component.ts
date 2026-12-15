import { Component, input, output, signal, computed, HostListener } from '@angular/core';
import { Diploma } from '../../../core/models/diplomas.interface';
import { RouterLink } from '@angular/router';

type SortOption = 'title-desc' | 'title-asc' | 'newest-desc' | 'newest-asc';

@Component({
  selector: 'app-admin-table',
  imports: [RouterLink],
  standalone: true,
  templateUrl: './admin-table.component.html',
  styleUrl: './admin-table.component.css',
})
export class AdminTableComponent {
  diplomas = input<Diploma[]>([]);

  openedMenuId = input<string | null>(null);

  menuToggle = output<string>();
  menuClose = output<void>();

  sortDropdownOpen = signal(false);

  selectedSort = signal<SortOption>('title-asc');

  sortLabel = computed(() => {
    const labels: Record<SortOption, string> = {
      'title-desc': 'Title (descending)',
      'title-asc': 'Title (ascending)',
      'newest-desc': 'Newest (descending)',
      'newest-asc': 'Newest (ascending)',
    };

    return labels[this.selectedSort()];
  });

  sortedDiplomas = computed(() => {
    const items = [...this.diplomas()];
    const sort = this.selectedSort();

    return items.sort((a, b) => {
      if (sort.startsWith('title')) {
        const comparison = a.title.localeCompare(b.title);

        return sort === 'title-asc' ? comparison : -comparison;
      }

      const dateA = new Date((a as Diploma & { createdAt?: string }).createdAt ?? 0).getTime();

      const dateB = new Date((b as Diploma & { createdAt?: string }).createdAt ?? 0).getTime();

      return sort === 'newest-desc' ? dateB - dateA : dateA - dateB;
    });
  });

  toggleSortDropdown(): void {
    this.sortDropdownOpen.update((open) => !open);
  }

  changeSort(sort: SortOption): void {
    this.selectedSort.set(sort);
    this.sortDropdownOpen.set(false);
  }

  toggleMenu(id: string): void {
    this.menuToggle.emit(id);
  }

  closeMenu(): void {
    this.menuClose.emit();
  }
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;

    if (!target.closest('.sort-dropdown-container')) {
      this.sortDropdownOpen.set(false);
    }
  }
}
