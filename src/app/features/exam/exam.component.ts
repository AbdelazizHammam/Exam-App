import { Component, DestroyRef, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';

import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { combineLatest, filter, interval, switchMap, take, takeWhile } from 'rxjs';

import { SideBarComponent } from '../../shared/components/side-bar/side-bar.component';
import { ResultComponent } from './result/result.component';

import { DiplomasService } from '../../core/services/diplomas/diplomas.service';
import { ExamsService } from '../../core/services/exams/exams.service';

import {
  loadQuestions,
  selectAnswer,
  nextQuestion,
  previousQuestion,
  tickTimer,
  submitExam,
} from './state/exam.actions';

import {
  selectQuestions,
  selectCurrentQuestion,
  selectCurrentQuestionIndex,
  selectSelectedAnswers,
  selectIsLoading,
  selectExamError,
  selectIsSubmitted,
  selectRemainingTime,
  selectIsSubmitting,
  selectSubmitError,
} from './state/exam.selectors';

@Component({
  selector: 'app-exam',
  imports: [SideBarComponent, ResultComponent],
  templateUrl: './exam.component.html',
  styleUrl: './exam.component.css',
})
export class ExamComponent implements OnInit {
  // Services
  private readonly diplomasService = inject(DiplomasService);
  private readonly examsService = inject(ExamsService);
  private readonly route = inject(ActivatedRoute);
  private readonly location = inject(Location);
  private readonly store = inject(Store);
  private readonly destroyRef = inject(DestroyRef);
  id = inject(PLATFORM_ID);

  // Titles
  diplomaTitle = signal('Diplomas');
  examTitle = signal('Exam');

  // NgRx Selectors
  questions = this.store.selectSignal(selectQuestions);

  currentQuestion = this.store.selectSignal(selectCurrentQuestion);

  currentQuestionIndex = this.store.selectSignal(selectCurrentQuestionIndex);

  selectedAnswers = this.store.selectSignal(selectSelectedAnswers);

  isLoading = this.store.selectSignal(selectIsLoading);

  error = this.store.selectSignal(selectExamError);

  isSubmitted = this.store.selectSignal(selectIsSubmitted);

  remainingTime = this.store.selectSignal(selectRemainingTime);

  // Submit State
  isSubmitting = this.store.selectSignal(selectIsSubmitting);

  submitError = this.store.selectSignal(selectSubmitError);

  // Initialize
  ngOnInit(): void {
    this.getID();
    this.startTimer();
  }

  // Get Route IDs
  getID(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const diplomaId = params.get('diplomaId');
      const examId = params.get('examId');

      if (diplomaId) {
        this.getDiplomaTitle(diplomaId);
      }

      if (diplomaId && examId) {
        this.getExamTitle(diplomaId, examId);

        this.store.dispatch(
          loadQuestions({
            examId,
            startedAt: new Date().toISOString(),
          }),
        );
      }
    });
  }

  // Get Diploma Title
  getDiplomaTitle(id: string): void {
    this.diplomasService
      .getAllDiplomas()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          const diploma = res.payload.data.find((item: any) => item.id === id);

          this.diplomaTitle.set(diploma?.title ?? 'Diplomas');
        },

        error: (err) => console.error(err),
      });
  }

  // Get Exam Title
  getExamTitle(diplomaId: string, examId: string): void {
    this.examsService
      .getAllExams(diplomaId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          const exam = res.payload.data.find((item: any) => item.id === examId);

          this.examTitle.set(exam?.title ?? 'Exam');
        },

        error: (err) => console.error(err),
      });
  }

  // Select Answer
  onSelectAnswer(answerId: string): void {
    if (this.isSubmitted() || this.isSubmitting()) return;

    const questionId = this.currentQuestion()?.id;

    if (!questionId) return;

    this.store.dispatch(
      selectAnswer({
        questionId,
        answerId,
      }),
    );
  }

  // Next Question
  onNextQuestion(): void {
    if (this.isSubmitted() || this.isSubmitting()) return;

    this.store.dispatch(nextQuestion());
  }

  // Previous Question
  onPreviousQuestion(): void {
    if (this.isSubmitted() || this.isSubmitting()) return;

    this.store.dispatch(previousQuestion());
  }

  // Submit Exam
  onSubmitExam(): void {
    if (this.isSubmitted() || this.isSubmitting()) return;

    this.store.dispatch(submitExam());
  }

  // Start Timer
  private startTimer(): void {
    combineLatest([this.store.select(selectQuestions), this.store.select(selectIsLoading)])
      .pipe(
        filter(([questions, isLoading]) => !isLoading && questions.length > 0),

        take(1),

        switchMap(() =>
          interval(1000).pipe(takeWhile(() => this.remainingTime() > 0 && !this.isSubmitted())),
        ),

        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        if (this.remainingTime() <= 1) {
          this.store.dispatch(tickTimer());

          this.store.dispatch(submitExam());
        } else {
          this.store.dispatch(tickTimer());
        }
      });
  }

  // Format Timer
  formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);

    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
  }

  // Restart Exam
  restartExam(): void {
    const examId = this.route.snapshot.paramMap.get('examId');

    if (!examId) return;

    this.store.dispatch(
      loadQuestions({
        examId,
        startedAt: new Date().toISOString(),
      }),
    );

    // Start a new timer after questions are loaded
    this.startTimer();
  }

  // Explore Exams
  exploreExams(): void {
    this.goBack();
  }

  // Go Back
  goBack(): void {
    this.location.back();
  }
}
