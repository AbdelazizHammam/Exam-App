export interface Answer {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface QuestionDetails {
  id: string;
  text: string;
  examId: string;
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
  answers: Answer[];
  exam: {
    id: string;
    title: string;
  };
}

export interface QuestionResponse {
  question?: QuestionDetails;
  payload?: {
    question?: QuestionDetails;
  };
}
export interface AnswerDraft {
  text: string;
  isCorrect: boolean;
}

 export interface QuestionDraft {
  id: number;
  text: string;
  answers: AnswerDraft[];
  draft: string;
  adding: boolean;
}
