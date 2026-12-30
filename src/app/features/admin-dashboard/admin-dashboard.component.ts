import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { DiplomasService } from '../../core/services/diplomas/diplomas.service';
import { Diploma, DiplomasResponse } from '../../core/models/diplomas.interface';
import { AdminTableComponent } from './admin-table/admin-table.component';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [FormsModule, AdminTableComponent, RouterLink],
  templateUrl: './admin-dashboard.component.html',
})
export class AdminDashboardComponent implements OnInit {
  private readonly diplomasService = inject(DiplomasService);

  diplomas = signal<Diploma[]>([]);

  loading = signal(false);
  error = signal('');

  searchTerm = signal('');
  immutabilityFilter = signal('');

  filtersVisible = signal(true);

  currentPage = signal(1);
  pageSize = 10;

  totalDiplomas = signal(0);
  totalPages = signal(1);

  sortBy = signal('title-asc');

  openedMenuId = signal<string | null>(null);

  filteredDiplomas = computed(() => {
    const search = this.searchTerm().trim().toLowerCase();
    const immutable = this.immutabilityFilter();

    let result = this.diplomas().filter((diploma) => {
      const matchesSearch =
        diploma.title.toLowerCase().includes(search) ||
        (diploma.description ?? '').toLowerCase().includes(search);

      const matchesImmutable = immutable === '' || String(!!diploma.immutable) === immutable;

      return matchesSearch && matchesImmutable;
    });

    switch (this.sortBy()) {
      case 'title-asc':
        result = [...result].sort((a, b) => a.title.localeCompare(b.title));
        break;

      case 'title-desc':
        result = [...result].sort((a, b) => b.title.localeCompare(a.title));
        break;

      case 'newest':
        result = [...result].sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
        break;

      case 'oldest':
        result = [...result].sort((a, b) => (a.createdAt ?? '').localeCompare(b.createdAt ?? ''));
        break;
    }

    return result;
  });

  ngOnInit(): void {
    this.loadDiplomas();
  }

  loadDiplomas(): void {
    this.loading.set(true);
    this.error.set('');

    this.diplomasService.getAllDiplomas(this.currentPage(), this.pageSize).subscribe({
      next: (response) => {
        const apiResponse = response as unknown as DiplomasResponse;

        this.diplomas.set(apiResponse.payload.data ?? []);

        this.totalDiplomas.set(apiResponse.payload.metadata.total ?? 0);

        this.totalPages.set(apiResponse.payload.metadata.totalPages ?? 1);

        this.loading.set(false);
      },

      error: () => {
        this.error.set('Failed to load diplomas.');
        this.loading.set(false);
      },
    });
  }

  applyFilters(): void {
    this.currentPage.set(1);
    this.loadDiplomas();
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.immutabilityFilter.set('');
    this.sortBy.set('title-asc');
    this.currentPage.set(1);

    this.loadDiplomas();
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages() || page === this.currentPage()) {
      return;
    }

    this.currentPage.set(page);
    this.loadDiplomas();
  }

  toggleFilters(): void {
    this.filtersVisible.update((visible) => !visible);
  }

  toggleMenu(id: string): void {
    this.openedMenuId.update((current) => (current === id ? null : id));
  }

  closeMenu(): void {
    this.openedMenuId.set(null);
  }

  get firstItem(): number {
    return this.totalDiplomas() === 0 ? 0 : (this.currentPage() - 1) * this.pageSize + 1;
  }

  get lastItem(): number {
    return Math.min(this.currentPage() * this.pageSize, this.totalDiplomas());
  }
}
