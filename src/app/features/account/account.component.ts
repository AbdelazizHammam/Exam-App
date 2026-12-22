import { Component, inject, OnInit, signal } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';

import { SideBarComponent } from '../../shared/components/side-bar/side-bar.component';
import { AuthService } from '../../core/auth/auth.service';
import { ChangePasswordComponent } from '../change-password/change-password.component';
import { ProfileInfoComponent } from './profile-info/profile-info.component';

@Component({
  selector: 'app-account',
  imports: [SideBarComponent, ChangePasswordComponent, ProfileInfoComponent],
  templateUrl: './account.component.html',
  styleUrl: './account.component.css',
})
export class AccountComponent implements OnInit {
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  userData: any;

  activeTab = signal<'profile' | 'password'>('profile');

  ngOnInit(): void {
    this.getUserProfile();
  }

  getUserProfile(): void {
    this.authService.getUserProfile().subscribe({
      next: (res) => {
        this.userData = res.payload.user;
      },
      error: (err) => {
        console.error('Error fetching user profile:', err);
      },
    });
  }

  goBack(): void {
    this.location.back();
  }

  logout(): void {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}
