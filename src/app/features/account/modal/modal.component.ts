import { Component, inject, input, output, signal } from '@angular/core';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-modal',
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.css',
})
export class ModalComponent {
  private readonly authService = inject(AuthService);

  isOpen = input(false);
  closed = output<void>();

  verifyRequested = output<{ email: string; otp: string }>();

  step = signal<'email' | 'otp'>('email');

  newEmail = signal('');
  otp = signal(['', '', '', '', '', '']);

  isLoading = signal(false);
  errorMessage = signal('');

  // Request New Email
  onNext(): void {
    const email = this.newEmail().trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.errorMessage.set('Please enter a valid email address.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.authService
      .newEmail({
        newEmail: email,
      })
      .subscribe({
        next: () => {
          this.isLoading.set(false);
          this.step.set('otp');
        },
        error: (err) => {
          this.isLoading.set(false);
          this.errorMessage.set(err.error?.message || 'Failed to send verification code.');
        },
      });
  }

  // Update OTP digit
  setOtpDigit(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.replace(/\D/g, '').slice(-1);

    this.otp.update((digits) => {
      const updated = [...digits];
      updated[index] = value;
      return updated;
    });

    input.value = value;

    if (value && index < 5) {
      const inputs = input.parentElement?.querySelectorAll('input');
      (inputs?.[index + 1] as HTMLInputElement)?.focus();
    }
  }

  // OTP keyboard navigation
  onOtpKeydown(event: KeyboardEvent, index: number): void {
    const input = event.target as HTMLInputElement;

    if (event.key === 'Backspace' && !input.value && index > 0) {
      const inputs = input.parentElement?.querySelectorAll('input');
      (inputs?.[index - 1] as HTMLInputElement)?.focus();
    }
  }

  // Verify OTP
  verifyCode(): void {
    const code = this.otp().join('');

    if (code.length !== 6) {
      this.errorMessage.set('Please enter the 6-digit verification code.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.authService
      .verifyEmailOtp({
        code: code,
      })
      .subscribe({
        next: () => {
          this.isLoading.set(false);

          this.verifyRequested.emit({
            email: this.newEmail().trim(),
            otp: code,
          });

          this.resetModal();
          this.closed.emit();
        },
        error: (err) => {
          this.isLoading.set(false);
          this.errorMessage.set(err.error?.message || 'Invalid verification code.');
        },
      });
  }

  editEmail(): void {
    this.step.set('email');
    this.errorMessage.set('');
  }

  close(): void {
    this.resetModal();
    this.closed.emit();
  }

  private resetModal(): void {
    this.step.set('email');
    this.newEmail.set('');
    this.otp.set(['', '', '', '', '', '']);
    this.errorMessage.set('');
    this.isLoading.set(false);
  }
}
