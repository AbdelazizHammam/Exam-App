import { Component, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { Diploma, DiplomasResponse } from '../../core/models/diplomas.interface';
import { DiplomasService } from '../../core/services/diplomas/diplomas.service';
import { ExamsService } from '../../core/services/exams/exams.service';

interface QuestionDraft {
  text: string;
  answers: { text: string; isCorrect: boolean }[];
}

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-new-exam',
  templateUrl: './new-exam.component.html',
})
export class NewExamComponent implements OnInit {
  private readonly examsService = inject(ExamsService);
  private readonly diplomasService = inject(DiplomasService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  diplomas = signal<Diploma[]>([]);
  saving = signal(false);
  error = signal('');
  questions = signal<QuestionDraft[]>([]);

  // لو الامتحان اتحفظ وسؤال فشل، الـ Save التاني مايعملش امتحان جديد
  private createdExamId = '';

  form = this.fb.group({
    title: ['', Validators.required],
    description: [''],
    image: [''],
    duration: [0, [Validators.required, Validators.min(1)]],
    diplomaId: ['', Validators.required],
  });

  ngOnInit(): void {
    this.diplomasService.getAllDiplomas(1, 100).subscribe({
      next: (response) =>
        this.diplomas.set((response as unknown as DiplomasResponse).payload.data ?? []),
      error: () => this.error.set('Failed to load diplomas.'),
    });
  }

  diplomaTitle(): string {
    const id = this.form.controls.diplomaId.value;
    return this.diplomas().find((diploma) => diploma.id === id)?.title ?? '';
  }

  imageName(): string {
    return this.form.controls.image.value.split('/').pop() ?? '';
  }

  removeImage(): void {
    this.form.controls.image.setValue('');
  }

  addQuestion(): void {
    this.questions.update((questions) => [
      ...questions,
      {
        text: '',
        answers: [
          { text: '', isCorrect: true },
          { text: '', isCorrect: false },
        ],
      },
    ]);
  }

  removeQuestion(question: QuestionDraft): void {
    this.questions.update((questions) => questions.filter((item) => item !== question));
  }

  addAnswer(question: QuestionDraft): void {
    question.answers.push({ text: '', isCorrect: false });
  }

  setCorrect(question: QuestionDraft, index: number): void {
    question.answers.forEach((answer, i) => (answer.isCorrect = i === index));
  }

  removeAnswer(question: QuestionDraft, index: number): void {
    question.answers.splice(index, 1);
    if (!question.answers.some((answer) => answer.isCorrect)) this.setCorrect(question, 0);
  }

  async save(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Title, diploma and a duration of at least 1 minute are required.');
      return;
    }

    const incomplete = this.questions().some(
      (question) => !question.text.trim() || question.answers.some((answer) => !answer.text.trim()),
    );
    if (incomplete) {
      this.error.set('Fill in every question and answer, or remove the empty ones.');
      return;
    }

    this.saving.set(true);
    this.error.set('');

    try {
      const payload = this.form.getRawValue();

      if (this.createdExamId) {
        await firstValueFrom(this.examsService.updateExam(this.createdExamId, payload));
      } else {
        const response: any = await firstValueFrom(this.examsService.createExam(payload));
        this.createdExamId =
          response.payload?.exam?.id ?? response.payload?.id ?? response.id ?? '';
      }

      if (!this.createdExamId) {
        // من غير id مش هنقدر نضيف الأسئلة
        this.error.set('Exam saved, but the response has no id, so questions were not added.');
        return;
      }

      for (const question of this.questions()) {
        await firstValueFrom(
          this.examsService.createQuestion({
            text: question.text.trim(),
            examId: this.createdExamId,
            answers: question.answers,
          }),
        );
        // نشيل اللي اتحفظ عشان مايتكررش
        this.removeQuestion(question);
      }

      await this.router.navigate(['/exam-details', this.createdExamId]);
    } catch (response: any) {
      const reason = response.error?.message ?? 'Request failed.';
      this.error.set(
        this.createdExamId
          ? `Exam saved, but some questions were not: ${reason} Press Save to retry.`
          : reason,
      );
    } finally {
      this.saving.set(false);
    }
  }
}
