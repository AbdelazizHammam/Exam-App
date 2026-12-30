import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';

import { ExamsService } from '../../core/services/exams/exams.service';
import { QuestionDraft } from '../../core/models/question.interface';


@Component({
  selector: 'app-new-question',
  imports: [RouterLink, NgTemplateOutlet],
  templateUrl: './new-question.component.html',
})
export class NewQuestionComponent {
  private readonly examsService = inject(ExamsService);
  private readonly router = inject(Router);
  private readonly params = inject(ActivatedRoute).snapshot.paramMap;
  private nextId = 1;

  readonly questionId = this.params.get('id') ?? '';
  readonly isEdit = !!this.questionId;
  readonly examId = signal(this.params.get('examId') ?? '');
  private readonly loadedExamTitle = signal('');

  private readonly examsResource = rxResource({
    stream: () => this.examsService.getAdminExams(1, 100).pipe(map((res) => res.payload.data)),
  });

  readonly exams = computed(() =>
    this.examsResource.hasValue() ? this.examsResource.value() : [],
  );

  readonly examTitle = computed(
    () =>
      this.loadedExamTitle() || this.exams().find((exam) => exam.id === this.examId())?.title || '',
  );

  readonly bulk = signal(false);
  readonly questions = signal<QuestionDraft[]>([this.emptyQuestion()]);
  readonly activeId = signal(this.questions()[0].id);
  readonly current = computed(
    () => this.questions().find((q) => q.id === this.activeId()) ?? this.questions()[0],
  );
  readonly loading = signal(this.isEdit);
  readonly saving = signal(false);
  readonly error = signal('');

  constructor() {
    if (this.isEdit) this.loadQuestion();
  }

  toggleBulk(): void {
    if (this.bulk() && this.questions().length > 1) {
      if (!confirm('Only the current question will be kept. Continue?')) return;
      this.questions.set([this.current()]);
    }
    this.bulk.update((value) => !value);
  }

  addQuestion(): void {
    const question = this.emptyQuestion();
    this.questions.update((list) => [...list, question]);
    this.activeId.set(question.id);
  }

  removeQuestion(id: number): void {
    const list = this.questions();
    const index = list.findIndex((q) => q.id === id);
    const question = list[index];
    const hasContent = question.text || question.draft || question.answers.length;

    if (list.length === 1 || (hasContent && !confirm('Remove this question?'))) return;

    const remaining = list.filter((q) => q.id !== id);
    if (this.current().id === id) {
      this.activeId.set(remaining[Math.max(index - 1, 0)].id);
    }
    this.questions.set(remaining);
  }

  setText(text: string): void {
    this.patch((q) => ({ ...q, text }));
  }

  setDraft(draft: string): void {
    this.patch((q) => ({ ...q, draft }));
  }

  addAnswer(): void {
    this.patch((q) => this.commitDraft(q));
  }

  openAddRow(): void {
    this.patch((q) => ({ ...q, adding: true }));
  }

  closeAddRow(): void {
    this.patch((q) => ({ ...q, adding: false, draft: '' }));
  }

  setCorrect(index: number): void {
    this.patch((q) => ({
      ...q,
      answers: q.answers.map((answer, i) => ({ ...answer, isCorrect: i === index })),
    }));
  }

  removeAnswer(index: number): void {
    this.patch((q) => ({ ...q, answers: q.answers.filter((_, i) => i !== index) }));
  }

  save(): void {
    // ضيف أي إجابة مكتوبة ولسه ماتضافتش
    this.questions.update((list) => list.map((q) => this.commitDraft(q)));

    const examId = this.examId();
    if (!examId) {
      this.error.set('Select an exam.');
      return;
    }

    const list = this.questions();
    const invalid = list.findIndex(
      (q) => !q.text.trim() || q.answers.length < 2 || !q.answers.some((a) => a.isCorrect),
    );

    if (invalid !== -1) {
      this.activeId.set(list[invalid].id);
      this.error.set(
        `Q${invalid + 1}: write the headline, add at least two answers and mark the correct one.`,
      );
      return;
    }

    const payload = list.map((q) => ({ text: q.text.trim(), answers: q.answers }));
    const request$ = this.isEdit
      ? this.examsService.updateQuestion(this.questionId, payload[0])
      : this.bulk()
        ? this.examsService.createQuestionsBulk(examId, payload)
        : this.examsService.createQuestion({ ...payload[0], examId });

    this.saving.set(true);
    this.error.set('');

    request$.subscribe({
      next: () =>
        this.router.navigate(
          this.isEdit ? ['/question', this.questionId] : ['/exam-details', examId],
        ),
      error: (response) => {
        this.error.set(response.error?.message ?? 'Failed to save.');
        this.saving.set(false);
      },
    });
  }

  private loadQuestion(): void {
    this.examsService
      .getQuestionById(this.questionId)
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (res) => {
          const question = res.payload?.question ?? res.question;
          if (!question) {
            this.error.set('Could not load the question.');
            return;
          }

          this.examId.set(question.examId || question.exam?.id || '');
          this.loadedExamTitle.set(question.exam?.title ?? '');
          this.patch((q) => ({
            ...q,
            text: question.text,
            answers: (question.answers ?? []).map(({ text, isCorrect }) => ({ text, isCorrect })),
            adding: false,
          }));
          this.loading.set(false);
        },
        error: () => this.error.set('Could not load the question.'),
      });
  }

  private emptyQuestion(): QuestionDraft {
    return { id: this.nextId++, text: '', answers: [], draft: '', adding: true };
  }

  private commitDraft(question: QuestionDraft): QuestionDraft {
    const text = question.draft.trim();
    if (!text) return question;

    return {
      ...question,
      draft: '',
      answers: [...question.answers, { text, isCorrect: false }],
    };
  }

  private patch(change: (question: QuestionDraft) => QuestionDraft): void {
    const id = this.current().id;
    this.questions.update((list) => list.map((q) => (q.id === id ? change(q) : q)));
  }
}
