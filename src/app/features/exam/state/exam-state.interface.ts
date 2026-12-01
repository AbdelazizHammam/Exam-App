export interface ExamAnswer {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface ExamQuestion {
  id: string;
  text: string;
  examId: string;
  answers: ExamAnswer[];
}

export interface ExamQuestionsResponse {
  status: boolean;
  code: number;
  payload: {
    questions: ExamQuestion[];
  };
}

export interface ExamSubmission {
  id: string;
  userId: string;
  examId: string;
  examTitle: string;

  exam: {
    id: string;
    title: string;
    duration: number;
  };

  score: number;
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;

  startedAt: string;
  submittedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExamAnalytics {
  questionId: string;
  questionText: string;
  selectedAnswer: ExamAnswer | null;
  isCorrect: boolean;
  correctAnswer: ExamAnswer;
}

export interface ExamResult {
  submission: ExamSubmission;
  analytics: ExamAnalytics[];
}

export interface SubmitExamPayload {
  examId: string;
  answers: {
    questionId: string;
    answerId: string;
  }[];
  startedAt: string;
}

export interface ExamSubmitResponse {
  status: boolean;
  code: number;
  payload: ExamResult;
}
