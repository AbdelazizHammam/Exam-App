import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { DiplomasService } from '../../core/services/diplomas/diplomas.service';
import { ExamsService } from '../../core/services/exams/exams.service';
import { Diploma, DiplomasResponse } from '../../core/models/diplomas.interface';
import { Exam } from '../../core/models/exams.interface';
import { ExamTableComponent } from './exam-table/exam-table.component';

@Component({
  selector: 'app-exam-dashboard',
  imports: [FormsModule, RouterLink, ExamTableComponent],
  templateUrl: './exam-dashboard.component.html',
})
export class ExamDashboardComponent implements OnInit {
  private readonly examsService = inject(ExamsService);
  private readonly diplomasService = inject(DiplomasService);

  exams = signal<Exam[]>([]);
  diplomas = signal<Diploma[]>([]);
  loading = signal(false);
  error = signal('');
  filtersVisible = signal(true);
  openedMenuId = signal<string | null>(null);

  searchTerm = signal('');
  diplomaFilter = signal('');
  immutabilityFilter = signal('');
  appliedImmutability = signal('');

  currentPage = signal(1);
  totalExams = signal(0);
  totalPages = signal(1);
  readonly pageSize = 20;

  // الـ API مفيهوش (على حد علمي) فلتر immutable، فبنفلتره هنا
  visibleExams = computed(() => {
    const filter = this.appliedImmutability();
    return this.exams().filter(
      (exam) => !filter || String(!!(exam as Exam & { immutable?: boolean }).immutable) === filter,
    );
  });

  ngOnInit(): void {
    this.diplomasService.getAllDiplomas(1, 100).subscribe({
      next: (response) =>
        this.diplomas.set((response as unknown as DiplomasResponse).payload.data ?? []),
      error: () => this.error.set('Failed to load diplomas.'),
    });
    this.loadExams();
  }

  loadExams(): void {
    this.loading.set(true);
    this.error.set('');

    this.examsService
      .getAdminExams(
        this.currentPage(),
        this.pageSize,
        this.diplomaFilter(),
        this.searchTerm().trim(),
      )
      .subscribe({
        next: (response) => {
          const { payload } = response as unknown as {
            payload: { data: Exam[]; metadata: { total: number; totalPages: number } };
          };
          this.exams.set(payload.data ?? []);
          this.totalExams.set(payload.metadata.total ?? 0);
          this.totalPages.set(payload.metadata.totalPages || 1);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Failed to load exams.');
          this.loading.set(false);
        },
      });
  }

  applyFilters(): void {
    this.appliedImmutability.set(this.immutabilityFilter());
    this.currentPage.set(1);
    this.loadExams();
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.diplomaFilter.set('');
    this.immutabilityFilter.set('');
    this.applyFilters();
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages()) return;
    this.currentPage.set(page);
    this.loadExams();
  }

  deleteExam(id: string): void {
    this.closeMenu();
    if (!confirm('Delete this exam?')) return;

    this.examsService.deleteExam(id).subscribe({
      next: () => {
        if (this.exams().length === 1 && this.currentPage() > 1) {
          this.currentPage.update((page) => page - 1);
        }
        this.loadExams();
      },
      error: () => this.error.set('Failed to delete exam.'),
    });
  }

  toggleMenu(id: string): void {
    this.openedMenuId.update((current) => (current === id ? null : id));
  }

  closeMenu(): void {
    this.openedMenuId.set(null);
  }

  get firstItem(): number {
    return this.totalExams() === 0 ? 0 : (this.currentPage() - 1) * this.pageSize + 1;
  }

  get lastItem(): number {
    return Math.min(this.currentPage() * this.pageSize, this.totalExams());
  }
}
