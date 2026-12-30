import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment.development';

import { CreateExamPayload, Exam, ExamsResponse } from '../../models/exams.interface';
import { QuestionResponse } from '../../models/question.interface';

import {
  ExamQuestionsResponse,
  ExamSubmitResponse,
  SubmitExamPayload,
} from '../../../features/exam/state/exam-state.interface';

type QuestionPayload = {
  text: string;
  answers: { text: string; isCorrect: boolean }[];
};

@Injectable({
  providedIn: 'root',
})
export class ExamsService {
  private readonly httpClient = inject(HttpClient);

  // Get All Exams
  getAllExams(diplomaId: string, page = 1, limit = 6): Observable<ExamsResponse> {
    return this.httpClient.get<ExamsResponse>(environment.baseUrl + 'exams', {
      params: { diplomaId, page, limit },
    });
  }

  // Get Exam Questions
  getExam(id: string): Observable<ExamQuestionsResponse> {
    return this.httpClient.get<ExamQuestionsResponse>(environment.baseUrl + `questions/exam/${id}`);
  }

  // Submit Exam
  submitExam(payload: SubmitExamPayload): Observable<ExamSubmitResponse> {
    return this.httpClient.post<ExamSubmitResponse>(environment.baseUrl + 'submissions', payload);
  }

  // Create Exam
  createExam(payload: CreateExamPayload): Observable<Exam> {
    return this.httpClient.post<Exam>(environment.baseUrl + 'exams', payload);
  }

  getAdminExams(page = 1, limit = 20, diplomaId = '', search = ''): Observable<ExamsResponse> {
    const params: Record<string, string | number> = { page, limit };
    if (diplomaId) params['diplomaId'] = diplomaId;
    if (search) params['search'] = search;

    return this.httpClient.get<ExamsResponse>(environment.baseUrl + 'exams', { params });
  }

  getExamById(id: string): Observable<unknown> {
    return this.httpClient.get(environment.baseUrl + `exams/${id}`);
  }

  setExamImmutable(id: string, immutable: boolean): Observable<unknown> {
    return this.httpClient.patch(environment.baseUrl + `admin/exams/${id}/immutable`, {
      immutable,
    });
  }

  deleteExam(id: string): Observable<unknown> {
    return this.httpClient.delete(environment.baseUrl + `exams/${id}`);
  }

  // Update Exam
  updateExam(id: string, payload: CreateExamPayload): Observable<Exam> {
    return this.httpClient.put<Exam>(environment.baseUrl + `exams/${id}`, payload);
  }

  // Create Question
  createQuestion(payload: QuestionPayload & { examId: string }): Observable<unknown> {
    const { examId, ...question } = payload;
    return this.httpClient.post(environment.baseUrl + `questions/exam/${examId}`, question);
  }

  // Create Questions (Bulk)
  createQuestionsBulk(examId: string, questions: QuestionPayload[]): Observable<unknown> {
    return this.httpClient.post(environment.baseUrl + `questions/exam/${examId}/bulk`, {
      questions,
    });
  }

  // Question View
  getQuestionById(id: string): Observable<QuestionResponse> {
    return this.httpClient.get<QuestionResponse>(environment.baseUrl + `questions/${id}`);
  }

  // Update Question
  updateQuestion(id: string, question: QuestionPayload): Observable<unknown> {
    return this.httpClient.put(environment.baseUrl + `questions/${id}`, question);
  }

  // Delete Question
  deleteQuestion(id: string): Observable<unknown> {
    return this.httpClient.delete(environment.baseUrl + `questions/${id}`);
  }
}
