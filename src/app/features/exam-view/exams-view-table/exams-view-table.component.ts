import {
  Component,
  computed,
  ElementRef,
  HostListener,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

export interface QuestionRow {
  id: string;
  text?: string;
  title?: string;
  question?: string;
  createdAt?: string;
}

type SortOption = 'title-asc' | 'title-desc' | 'newest' | 'oldest';

@Component({
  imports: [RouterLink],
  selector: 'app-exams-view-table',
  styleUrl: './exams-view-table.component.css',
  templateUrl: './exams-view-table.component.html',
})
export class ExamsViewTableComponent {
  private readonly host = inject(ElementRef<HTMLElement>);

  // الـ id جاي من route صفحة الامتحان (view أو edit)
  readonly examId = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';

  questions = input<QuestionRow[]>([]);
  questionDelete = output<string>();

  sort = signal<SortOption>('newest');
  sortOpen = signal(false);
  openedMenuId = signal<string | null>(null);

  readonly sortOptions: { value: SortOption; label: string }[] = [
    { value: 'title-asc', label: 'Title (ascending)' },
    { value: 'title-desc', label: 'Title (descending)' },
    { value: 'newest', label: 'Newest first' },
    { value: 'oldest', label: 'Oldest first' },
  ];

  sortedQuestions = computed(() => {
    const sort = this.sort();

    return [...this.questions()].sort((a, b) => {
      if (sort.startsWith('title')) {
        const result = this.questionTitle(a).localeCompare(this.questionTitle(b));
        return sort === 'title-asc' ? result : -result;
      }
      const result = (a.createdAt ?? '').localeCompare(b.createdAt ?? '');
      return sort === 'oldest' ? result : -result;
    });
  });

  questionTitle(question: QuestionRow): string {
    return question.text ?? question.question ?? question.title ?? '';
  }

  changeSort(sort: SortOption): void {
    this.sort.set(sort);
    this.sortOpen.set(false);
  }

  toggleMenu(id: string): void {
    this.openedMenuId.update((current) => (current === id ? null : id));
  }

  delete(id: string): void {
    this.openedMenuId.set(null);
    this.questionDelete.emit(id);
  }

  @HostListener('document:click', ['$event'])
  closeOnOutsideClick(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.sortOpen.set(false);
      this.openedMenuId.set(null);
    }
  }
}
