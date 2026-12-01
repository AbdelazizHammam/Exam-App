import { createReducer, on } from '@ngrx/store';

import { initialExamState } from './exam-store.state';

import {
  loadQuestions,
  loadQuestionsFailure,
  loadQuestionsSuccess,
  selectAnswer,
  nextQuestion,
  previousQuestion,
  tickTimer,
  timeIsUp,
  submitExam,
  submitExamSuccess,
  submitExamFailure,
} from './exam.actions';

export const examReducer = createReducer(
  initialExamState,

  // Load Questions
  on(loadQuestions, (state, { examId, startedAt }) => ({
    ...state,
    examId,
    startedAt,
    isLoading: true,
    error: null,
    submitError: null,
  })),

  // Load Questions Success
  on(loadQuestionsSuccess, (state, { questions }) => ({
    ...state,
    questions,
    remainingTime: 10 * 60,
    currentQuestionIndex: 0,
    selectedAnswers: {},
    isLoading: false,
    isSubmitted: false,
    isSubmitting: false,
    error: null,
    submitError: null,
    result: null,
  })),

  // Load Questions Failure
  on(loadQuestionsFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Select Answer
  on(selectAnswer, (state, { questionId, answerId }) =>
    state.isSubmitted || state.isSubmitting || state.remainingTime === 0
      ? state
      : {
          ...state,
          selectedAnswers: {
            ...state.selectedAnswers,
            [questionId]: answerId,
          },
        },
  ),

  // Next Question
  on(nextQuestion, (state) => ({
    ...state,
    currentQuestionIndex:
      !state.isSubmitted &&
      !state.isSubmitting &&
      state.remainingTime > 0 &&
      state.currentQuestionIndex < state.questions.length - 1
        ? state.currentQuestionIndex + 1
        : state.currentQuestionIndex,
  })),

  // Previous Question
  on(previousQuestion, (state) => ({
    ...state,
    currentQuestionIndex:
      !state.isSubmitted &&
      !state.isSubmitting &&
      state.remainingTime > 0 &&
      state.currentQuestionIndex > 0
        ? state.currentQuestionIndex - 1
        : state.currentQuestionIndex,
  })),

  // Timer
  on(tickTimer, (state) => ({
    ...state,
    remainingTime:
      !state.isSubmitted && !state.isSubmitting && state.remainingTime > 0
        ? state.remainingTime - 1
        : state.remainingTime,
  })),

  // Time Is Up
  on(timeIsUp, (state) => ({
    ...state,
    remainingTime: 0,
  })),

  // Submit Exam
  on(submitExam, (state) =>
    state.isSubmitted || state.isSubmitting
      ? state
      : {
          ...state,
          isSubmitting: true,
          submitError: null,
        },
  ),

  // Submit Exam Success
  on(submitExamSuccess, (state, { result }) => ({
    ...state,
    isSubmitting: false,
    isSubmitted: true,
    result,
  })),

  // Submit Exam Failure
  on(submitExamFailure, (state, { error }) => ({
    ...state,
    isSubmitting: false,
    submitError: error,
  })),
);
