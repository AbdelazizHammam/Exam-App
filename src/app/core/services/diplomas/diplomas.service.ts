import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { DiplomasResponse } from '../../models/diplomas.interface';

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
}
