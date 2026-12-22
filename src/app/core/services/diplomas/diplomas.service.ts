import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import { environment } from '../../../../environments/environment.development';
import { Diploma, DiplomaDetailsResponse, DiplomasResponse } from '../../models/diplomas.interface';

@Injectable({
  providedIn: 'root',
})
export class DiplomasService {
  private readonly httpClient = inject(HttpClient);

  getAllDiplomas(page = 1, limit = 6): Observable<DiplomasResponse> {
    return this.httpClient.get<DiplomasResponse>(environment.baseUrl + 'diplomas', {
      params: { page, limit },
    });
  }

  getDiploma(id: string): Observable<Diploma> {
    return this.httpClient
      .get<DiplomaDetailsResponse>(environment.baseUrl + `diplomas/${id}`)
      .pipe(map((res) => res.payload.diploma));
  }

  updateDiploma(id: string, data: Diploma): Observable<any> {
    return this.httpClient.put(environment.baseUrl + `diplomas/${id}`, data);
  }

  deleteDiploma(id: string): Observable<any> {
    return this.httpClient.delete<any>(environment.baseUrl + `diplomas/${id}`);
  }

  immutableDiploma(id: string, immutable: boolean): Observable<any> {
    return this.httpClient.patch(environment.baseUrl + `admin/diplomas/${id}/immutable`, {
      immutable,
    });
  }

  createDiploma(data: object): Observable<any> {
    return this.httpClient.post(environment.baseUrl + 'diplomas', data);
  }
}
