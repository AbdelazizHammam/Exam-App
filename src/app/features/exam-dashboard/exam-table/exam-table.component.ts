import { Component, computed, HostListener, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Diploma } from '../../../core/models/diplomas.interface';
import { Exam } from '../../../core/models/exams.interface';

type SortOption =
  'title-desc' | 'title-asc' | 'questions-desc' | 'questions-asc' | 'newest-desc' | 'newest-asc';

type ExamRow = Exam & {
  immutable?: boolean;
  diplomaId?: string;
  diploma?: { title: string };
};

@Component({
  imports: [RouterLink],
  selector: 'app-exam-table',
  styleUrl: './exam-table.component.css',
  templateUrl: './exam-table.component.html',
})
export class ExamTableComponent {
  exams = input<Exam[]>([]);
  diplomas = input<Diploma[]>([]);
  openedMenuId = input<string | null>(null);

  menuToggle = output<string>();
  menuClose = output<void>();
  examDelete = output<string>();

  sortDropdownOpen = signal(false);
  selectedSort = signal<SortOption>('title-asc');

  readonly sortOptions: { value: SortOption; label: string; order: string; icon: string }[] = [
    { value: 'title-desc', label: 'Title', order: 'descending', icon: 'fa-arrow-down-z-a' },
    { value: 'title-asc', label: 'Title', order: 'ascending', icon: 'fa-arrow-down-a-z' },
    {
      value: 'questions-desc',
      label: 'Questions No.',
      order: 'descending',
      icon: 'fa-arrow-down-9-1',
    },
    {
      value: 'questions-asc',
      label: 'Questions No.',
      order: 'ascending',
      icon: 'fa-arrow-down-1-9',
    },
    { value: 'newest-desc', label: 'Newest', order: 'descending', icon: 'fa-calendar-minus' },
    { value: 'newest-asc', label: 'Newest', order: 'ascending', icon: 'fa-calendar-plus' },
  ];

  sortedExams = computed(() => {
    const sort = this.selectedSort();
    const time = (exam: ExamRow) => new Date(exam.createdAt).getTime();

    return [...(this.exams() as ExamRow[])].sort((a, b) => {
      switch (sort) {
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'title-desc':
          return b.title.localeCompare(a.title);
        case 'questions-asc':
          return a.questionsCount - b.questionsCount;
        case 'questions-desc':
          return b.questionsCount - a.questionsCount;
        case 'newest-asc':
          return time(a) - time(b);
        case 'newest-desc':
          return time(b) - time(a);
      }
    });
  });

  private readonly diplomaTitles = computed(
    () => new Map(this.diplomas().map((d) => [d.id, d.title])),
  );

  diplomaTitle(exam: ExamRow): string {
    return exam.diploma?.title ?? this.diplomaTitles().get(exam.diplomaId ?? '') ?? '—';
  }

  changeSort(sort: SortOption): void {
    this.selectedSort.set(sort);
    this.sortDropdownOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;

    if (!target.closest('.sort-dropdown-container')) {
      this.sortDropdownOpen.set(false);
    }
    if (this.openedMenuId()) {
      this.menuClose.emit();
    }
  }
}
