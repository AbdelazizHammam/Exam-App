import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { ExamsService } from '../../core/services/exams/exams.service';

interface Answer {
  text: string;
  isCorrect: boolean;
}

@Component({
  imports: [RouterLink],
  selector: 'app-new-question',
  templateUrl: './new-question.component.html',
})
export class NewQuestionComponent {
  private readonly examsService = inject(ExamsService);
  private readonly router = inject(Router);

  readonly examId = inject(ActivatedRoute).snapshot.paramMap.get('examId') ?? '';

  text = signal('');
  answers = signal<Answer[]>([
    { text: '', isCorrect: true },
    { text: '', isCorrect: false },
  ]);
  saving = signal(false);
  error = signal('');

  addAnswer(): void {
    this.answers.update((answers) => [...answers, { text: '', isCorrect: false }]);
  }

  setAnswerText(index: number, text: string): void {
    this.answers.update((answers) =>
      answers.map((answer, i) => (i === index ? { ...answer, text } : answer)),
    );
  }

  setCorrect(index: number): void {
    this.answers.update((answers) =>
      answers.map((answer, i) => ({ ...answer, isCorrect: i === index })),
    );
  }

  removeAnswer(index: number): void {
    this.answers.update((answers) => answers.filter((_, i) => i !== index));
    if (!this.answers().some((answer) => answer.isCorrect)) this.setCorrect(0);
  }

  save(): void {
    const text = this.text().trim();
    const answers = this.answers().map((answer) => ({ ...answer, text: answer.text.trim() }));

    if (!text || answers.some((answer) => !answer.text)) {
      this.error.set('Write the question and fill in every answer.');
      return;
    }

    this.saving.set(true);
    this.error.set('');

    this.examsService.createQuestion({ text, examId: this.examId, answers }).subscribe({
      next: () => this.router.navigate(['/exam-details', this.examId]),
      error: (response) => {
        this.error.set(response.error?.message ?? 'Failed to create question.');
        this.saving.set(false);
      },
    });
  }
}
