import { ExamQuestion, ExamResult } from './exam-state.interface';
import { createAction, props } from '@ngrx/store';

// Load Questions
export const loadQuestions = createAction(
  '[Exam] Load Questions',
  props<{
    examId: string;
    startedAt: string;
  }>(),
);

export const loadQuestionsSuccess = createAction(
  '[Exam] Load Questions Success',
  props<{
    questions: ExamQuestion[];
  }>(),
);

export const loadQuestionsFailure = createAction(
  '[Exam] Load Questions Failure',
  props<{ error: string }>(),
);

// Select Answer
export const selectAnswer = createAction(
  '[Exam] Select Answer',
  props<{
    questionId: string;
    answerId: string;
  }>(),
);

// Navigation
export const nextQuestion = createAction('[Exam] Next Question');
export const previousQuestion = createAction('[Exam] Previous Question');

// Timer
export const tickTimer = createAction('[Exam] Tick Timer');
export const timeIsUp = createAction('[Exam] Time Is Up');

// Submit Exam
export const submitExam = createAction('[Exam] Submit Exam');

export const submitExamSuccess = createAction(
  '[Exam] Submit Exam Success',
  props<{ result: ExamResult }>(),
);

export const submitExamFailure = createAction(
  '[Exam] Submit Exam Failure',
  props<{ error: string }>(),
);
