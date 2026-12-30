import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment.development';

import { AdminUsersResponse, AdminAuditLogsResponse } from '../../models/admin.interface';

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  private readonly httpClient = inject(HttpClient);
  private readonly baseUrl = environment.baseUrl + 'admin/';

  getUsers(page = 1, limit = 10): Observable<AdminUsersResponse> {
    return this.httpClient.get<AdminUsersResponse>(`${this.baseUrl}users`, {
      params: { page, limit },
    });
  }

  getAuditLogs(page = 1, limit = 10): Observable<AdminAuditLogsResponse> {
    return this.httpClient.get<AdminAuditLogsResponse>(`${this.baseUrl}audit-logs`, {
      params: { page, limit },
    });
  }
}
