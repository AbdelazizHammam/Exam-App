import { Component, computed, inject, signal } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';

import { ExamsService } from '../../core/services/exams/exams.service';

@Component({
  selector: 'app-question-view',
  imports: [RouterLink],
  templateUrl: './question-view.component.html',
})
export class QuestionViewComponent {
  private readonly examsService = inject(ExamsService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly id = toSignal(this.route.paramMap.pipe(map((params) => params.get('id')!)));

  protected readonly questionResource = rxResource({
    params: () => this.id(),
    stream: ({ params: id }) =>
      this.examsService.getQuestionById(id).pipe(
        map((res) => {
          const question = res.payload?.question ?? res.question;
          if (!question) throw new Error('Unexpected question response');

          return {
            ...question,
            answers: question.answers ?? [],
            exam: question.exam ?? { id: question.examId, title: 'Exam' },
          };
        }),
      ),
  });

  protected readonly question = computed(() =>
    this.questionResource.hasValue() ? this.questionResource.value() : undefined,
  );

  protected readonly deleting = signal(false);
  protected readonly deleteError = signal('');

  protected deleteQuestion(): void {
    const question = this.question();
    if (!question || !confirm('Delete this question?')) return;

    this.deleting.set(true);
    this.deleteError.set('');

    this.examsService.deleteQuestion(question.id).subscribe({
      next: () => this.router.navigate(['/exam-details', question.examId]),
      error: () => {
        this.deleting.set(false);
        this.deleteError.set('Could not delete the question. Please try again.');
      },
    });
  }

  protected editQuestion(): void {
    const question = this.question();
    if (question) this.router.navigate(['/question-edit', question.id]);
  }
}