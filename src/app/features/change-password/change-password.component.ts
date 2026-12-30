import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth/auth.service';
import { InputComponent } from '../../shared/components/input/input.component';


@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [ReactiveFormsModule, InputComponent],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.css',
})
export class ChangePasswordComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);

  passwordError = signal('');
  passwordSuccess = signal('');
  isChangingPassword = signal(false);

  passwordForm = this.fb.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required],
  });

  changePasswordSubmit(): void {
    this.passwordError.set('');
    this.passwordSuccess.set('');

    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const { currentPassword, newPassword, confirmPassword } = this.passwordForm.getRawValue();

    if (newPassword !== confirmPassword) {
      this.passwordError.set('New password and confirmation do not match.');
      return;
    }

    if (currentPassword === newPassword) {
      this.passwordError.set('New password must be different from current password.');
      return;
    }

    this.isChangingPassword.set(true);

    this.authService
      .changePassword({
        currentPassword: currentPassword!,
        newPassword: newPassword!,
        confirmPassword: confirmPassword!,
      })
      .subscribe({
        next: (res: any) => {
          this.passwordSuccess.set(res.message || 'Password changed successfully.');

          this.passwordForm.reset();
          this.isChangingPassword.set(false);
        },
        error: (err) => {
          this.passwordError.set(err.error?.message || 'Failed to change password.');

          this.isChangingPassword.set(false);
        },
      });
  }
}
