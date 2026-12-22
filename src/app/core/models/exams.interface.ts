export interface Exam {
  id: string;
  title: string;
  description: string;
  image: string;
  duration: number;
  diplomaId: string;
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
  diploma: {
    id: string;
    title: string;
  };
  questionsCount: number;
}

export interface ExamsResponse {
  status: boolean;
  code: number;
  payload: {
    data: Exam[];
    metadata: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}
export interface CreateExamPayload {
  title: string;
  description: string;
  image: string;
  duration: number;
  diplomaId: string;
}

export interface UpdateExamResponse {
  exam: Exam;
}
export interface ExamDetails {
  id: string;
  title: string;
  description?: string;
  image?: string;
  duration?: number;
  questionsCount?: number;
  immutable?: boolean;
  diplomaId?: string;
  diploma?: { id: string; title: string };
}