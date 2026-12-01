import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ExamState } from './exam-store.state';

// Feature Selector
export const selectExamState = createFeatureSelector<ExamState>('exam');

// Questions
export const selectQuestions = createSelector(selectExamState, (state) => state.questions);

// Current Question Index
export const selectCurrentQuestionIndex = createSelector(
  selectExamState,
  (state) => state.currentQuestionIndex,
);

// Current Question
export const selectCurrentQuestion = createSelector(
  selectQuestions,
  selectCurrentQuestionIndex,
  (questions, index) => questions[index] ?? null,
);

// Selected Answers
export const selectSelectedAnswers = createSelector(
  selectExamState,
  (state) => state.selectedAnswers,
);

// Remaining Time
export const selectRemainingTime = createSelector(selectExamState, (state) => state.remainingTime);

// Loading
export const selectIsLoading = createSelector(selectExamState, (state) => state.isLoading);

// Submitted
export const selectIsSubmitted = createSelector(selectExamState, (state) => state.isSubmitted);

// Error
export const selectExamError = createSelector(selectExamState, (state) => state.error);

// Submitting
export const selectIsSubmitting = createSelector(selectExamState, (state) => state.isSubmitting);

// Submit Error
export const selectSubmitError = createSelector(selectExamState, (state) => state.submitError);

// Exam Result
export const selectExamResult = createSelector(selectExamState, (state) => state.result);

// Exam ID
export const selectExamId = createSelector(selectExamState, (state) => state.examId);

// Started At
export const selectStartedAt = createSelector(selectExamState, (state) => state.startedAt);
