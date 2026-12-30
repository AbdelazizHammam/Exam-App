import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { ExamsService } from '../../core/services/exams/exams.service';
import {
  ExamsViewTableComponent,
  QuestionRow,
} from './exams-view-table/exams-view-table.component';
import { ExamDetails } from '../../core/models/exams.interface';



@Component({
  imports: [RouterLink, ExamsViewTableComponent],
  selector: 'app-exam-view',
  styleUrl: './exam-view.component.css',
  templateUrl: './exam-view.component.html',
})
export class ExamViewComponent implements OnInit {
  private readonly examsService = inject(ExamsService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly examId = this.route.snapshot.paramMap.get('id') ?? '';

  exam = signal<ExamDetails | null>(null);
  questions = signal<QuestionRow[]>([]);
  error = signal('');
  ngOnInit(): void {
    this.examsService.getExamById(this.examId).subscribe({
      next: (response: any) =>
        this.exam.set(response.payload?.exam ?? response.payload ?? response),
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

  toggleImmutable(): void {
    const exam = this.exam();
    if (!exam) return;
    const immutable = !exam.immutable;

    this.examsService.setExamImmutable(exam.id, immutable).subscribe({
      next: () => this.exam.set({ ...exam, immutable }),
      error: () => this.error.set('Only a super admin can change immutability.'),
    });
  }

  deleteExam(): void {
    if (!confirm('Delete this exam?')) return;

    this.examsService.deleteExam(this.examId).subscribe({
      next: () => this.router.navigate(['/exam-dashboard']),
      error: () => this.error.set('Failed to delete exam.'),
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
