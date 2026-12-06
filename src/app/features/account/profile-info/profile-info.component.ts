import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { AuthService } from '../../../core/auth/auth.service';
import { Location } from '@angular/common';
import { InputComponent } from '../../../shared/components/input/input.component';
import { Router } from '@angular/router';
import { ModalComponent } from '../modal/modal.component';
import { DeleteAccountModalComponent } from '../delete-account-modal/delete-account-modal.component';

@Component({
  imports: [InputComponent, ReactiveFormsModule, ModalComponent, DeleteAccountModalComponent],
  selector: 'app-profile-info',
  styleUrl: './profile-info.component.css',
  templateUrl: './profile-info.component.html',
})
export class ProfileInfoComponent {
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);

  accountForm!: FormGroup;
  userData: any;

  accName = signal('');
  changeEmailOpen = signal(false);
  deleteAccountOpen = signal(false);

  isSaving = signal(false);
  successMessage = signal('');
  errorMessage = signal('');
  activeTab = signal<'profile' | 'password'>('profile');

  ngOnInit(): void {
    this.initForm();
    this.getUserProfile();
  }

  initForm(): void {
    this.accountForm = this.fb.group({
      firstName: [null, Validators.required],
      lastName: [null, Validators.required],
      email: [null, [Validators.required, Validators.email]],
      phone: [null, Validators.required],
    });
  }

  getUserProfile(): void {
    this.authService.getUserProfile().subscribe({
      next: (res) => {
        this.userData = res.payload.user;

        this.accName.set(this.userData.username);

        this.accountForm.patchValue({
          firstName: this.userData.firstName,
          lastName: this.userData.lastName,
          email: this.userData.email,
          phone: this.userData.phone,
        });
      },
      error: (err) => {
        console.error('Error fetching user profile:', err);
      },
    });
  }

  saveChanges(): void {
    this.successMessage.set('');
    this.errorMessage.set('');

    if (this.accountForm.invalid) {
      this.accountForm.markAllAsTouched();
      return;
    }

    if (this.isSaving()) return;

    const { firstName, lastName, phone } = this.accountForm.getRawValue();

    const payload = {
      firstName,
      lastName,
      profilePhoto: this.userData?.profilePhoto ?? '',
      phone,
    };

    this.isSaving.set(true);

    this.authService.saveChanges(payload).subscribe({
      next: (res) => {
        this.isSaving.set(false);

        this.userData = {
          ...this.userData,
          ...payload,
        };

        this.accountForm.markAsPristine();

        this.successMessage.set(
          res.message || 'Your account information has been updated successfully.',
        );
      },
      error: (err) => {
        this.isSaving.set(false);

        this.errorMessage.set(err.error?.message || 'Something went wrong. Please try again.');
      },
    });
  }

  goBack(): void {
    this.location.back();
  }

  changeEmail(): void {
    this.changeEmailOpen.set(true);
  }

  closeChangeEmail(): void {
    this.changeEmailOpen.set(false);
  }

  onVerifyEmailOtp(data: { email: string; otp: string }): void {
    this.accountForm.patchValue({
      email: data.email,
    });

    if (this.userData) {
      this.userData.email = data.email;
    }

    this.closeChangeEmail();
  }

  openDeleteAccount(): void {
    this.deleteAccountOpen.set(true);
  }

  closeDeleteAccount(): void {
    this.deleteAccountOpen.set(false);
  }

  onAccountDeleted(): void {
    localStorage.removeItem('token');
    this.deleteAccountOpen.set(false);

    this.router.navigate(['/login']);
  }
}
