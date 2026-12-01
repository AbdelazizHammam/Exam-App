import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment.development';

import { ExamsResponse } from '../../models/exams.interface';

import {
  ExamQuestionsResponse,
  ExamSubmitResponse,
  SubmitExamPayload,
} from '../../../features/exam/state/exam-state.interface';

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
}
