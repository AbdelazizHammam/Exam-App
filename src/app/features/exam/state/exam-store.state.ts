import { ExamQuestion, ExamResult } from './exam-state.interface';

export interface ExamState {
  questions: ExamQuestion[];
  currentQuestionIndex: number;
  selectedAnswers: Record<string, string>;
  remainingTime: number;
  isLoading: boolean;
  isSubmitted: boolean;
  error: string | null;

  // Submit Exam
  examId: string | null;
  startedAt: string | null;
  isSubmitting: boolean;
  submitError: string | null;
  result: ExamResult | null;
}

export const initialExamState: ExamState = {
  questions: [],
  currentQuestionIndex: 0,
  selectedAnswers: {},
  remainingTime: 0,
  isLoading: false,
  isSubmitted: false,
  error: null,

  // Submit Exam
  examId: null,
  startedAt: null,
  isSubmitting: false,
  submitError: null,
  result: null,
};
