import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly httpClient = inject(HttpClient);

  verifyEmail(data: object): Observable<any> {
    return this.httpClient.post(environment.baseUrl + 'auth/send-email-verification', data);
  }

  confirmEmail(data: object): Observable<any> {
    return this.httpClient.post(environment.baseUrl + 'auth/confirm-email-verification', data);
  }

  registerForm(data: object): Observable<any> {
    return this.httpClient.post(environment.baseUrl + 'auth/register', data);
  }

  loginForm(data: object): Observable<any> {
    return this.httpClient.post(environment.baseUrl + 'auth/login', data);
  }

  submitVerifyEmail(data: object): Observable<any> {
    return this.httpClient.post(environment.baseUrl + 'auth/forgot-password', data);
  }

  submitResetPassword(data: object): Observable<any> {
    return this.httpClient.post(environment.baseUrl + 'auth/reset-password', data);
  }

  getUserProfile(): Observable<any> {
    return this.httpClient.get(environment.baseUrl + 'users/profile');
  }

  // Request New Email
  newEmail(data: { newEmail: string }): Observable<any> {
    return this.httpClient.post(environment.baseUrl + 'users/email/request', data);
  }

  // Verify Email OTP
  verifyEmailOtp(data: { code: string }): Observable<any> {
    return this.httpClient.post(environment.baseUrl + 'users/email/confirm', data);
  }

  // Update User Profile
  saveChanges(data: {
    firstName: string;
    lastName: string;
    profilePhoto: string;
    phone: string;
  }): Observable<any> {
    return this.httpClient.patch(environment.baseUrl + 'users/profile', data);
  }

  changePassword(payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) {
    return this.httpClient.post(environment.baseUrl + 'users/change-password', payload);
  }
  // Delete Account
  deleteAccount(): Observable<any> {
    return this.httpClient.delete(environment.baseUrl + 'users/account');
  }
}
