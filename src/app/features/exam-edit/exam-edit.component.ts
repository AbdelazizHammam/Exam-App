import { Component, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Diploma, DiplomasResponse } from '../../core/models/diplomas.interface';
import { DiplomasService } from '../../core/services/diplomas/diplomas.service';
import { ExamsService } from '../../core/services/exams/exams.service';
import {
  ExamsViewTableComponent,
  QuestionRow,
} from '../exam-view/exams-view-table/exams-view-table.component';

@Component({
  imports: [ReactiveFormsModule, RouterLink, ExamsViewTableComponent],
  selector: 'app-exam-edit',
  templateUrl: './exam-edit.component.html',
})
export class ExamEditComponent implements OnInit {
  private readonly examsService = inject(ExamsService);
  private readonly diplomasService = inject(DiplomasService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly examId = this.route.snapshot.paramMap.get('id') ?? '';

  diplomas = signal<Diploma[]>([]);
  questions = signal<QuestionRow[]>([]);
  examTitle = signal('');
  loaded = signal(false);
  saving = signal(false);
  error = signal('');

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

    this.examsService.getExamById(this.examId).subscribe({
      next: (response: any) => {
        const exam = response.payload?.exam ?? response.payload ?? response;

        this.form.patchValue({
          title: exam.title ?? '',
          description: exam.description ?? '',
          image: exam.image ?? '',
          duration: exam.duration ?? 0,
          diplomaId: exam.diplomaId ?? exam.diploma?.id ?? '',
        });
        this.examTitle.set(exam.title ?? '');
        this.loaded.set(true);
      },
      error: () => this.error.set('Failed to load exam.'),
    });

    this.loadQuestions();
  }

  loadQuestions(): void {
    this.examsService.getExam(this.examId).subscribe({
      next: (response: any) =>
        this.questions.set(response.payload?.questions ?? response.payload?.data ?? []),
      error: () => this.error.set('Failed to load questions.'),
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

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Title, diploma and a duration of at least 1 minute are required.');
      return;
    }

    this.saving.set(true);
    this.error.set('');

    this.examsService.updateExam(this.examId, this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/exam-details', this.examId]),
      error: () => {
        this.error.set('Failed to update exam.');
        this.saving.set(false);
      },
    });
  }

  deleteQuestion(id: string): void {
    if (!confirm('Delete this question?')) return;

    this.examsService.deleteQuestion(id).subscribe({
      next: () => this.loadQuestions(),
      error: () => this.error.set('Failed to delete question.'),
    });
  }
}
