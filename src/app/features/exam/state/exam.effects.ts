import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { concatLatestFrom } from '@ngrx/operators';

import { catchError, map, of, switchMap, exhaustMap } from 'rxjs';

import { ExamsService } from './../../../core/services/exams/exams.service';

import {
  loadQuestions,
  loadQuestionsSuccess,
  loadQuestionsFailure,
  submitExam,
  submitExamSuccess,
  submitExamFailure,
} from './exam.actions';

import { selectExamState } from './exam.selectors';

@Injectable()
export class ExamEffects {
  private readonly actions$ = inject(Actions);
  private readonly examsService = inject(ExamsService);
  private readonly store = inject(Store);

  // Load Questions
  loadQuestions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadQuestions),

      switchMap(({ examId }) =>
        this.examsService.getExam(examId).pipe(
          map((response) =>
            loadQuestionsSuccess({
              questions: response.payload.questions,
            }),
          ),

          catchError((error) =>
            of(
              loadQuestionsFailure({
                error: error.error?.message || 'Failed to load questions',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  // Submit Exam
  submitExam$ = createEffect(() =>
    this.actions$.pipe(
      ofType(submitExam),

      concatLatestFrom(() => this.store.select(selectExamState)),

      exhaustMap(([_, state]) => {
        if (!state.examId || !state.startedAt) {
          return of(
            submitExamFailure({
              error: 'Exam information is missing',
            }),
          );
        }

        const payload = {
          examId: state.examId,
          answers: Object.entries(state.selectedAnswers).map(([questionId, answerId]) => ({
            questionId,
            answerId,
          })),
          startedAt: state.startedAt,
        };

        return this.examsService.submitExam(payload).pipe(
          map((response) =>
            submitExamSuccess({
              result: response.payload,
            }),
          ),

          catchError((error) =>
            of(
              submitExamFailure({
                error: error.error?.message || 'Submission failed',
              }),
            ),
          ),
        );
      }),
    ),
  );
}
