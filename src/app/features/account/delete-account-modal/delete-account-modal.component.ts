import { Component, inject, input, output, signal } from '@angular/core';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  imports: [],
  selector: 'app-delete-account-modal',
  styleUrl: './delete-account-modal.component.css',
  templateUrl: './delete-account-modal.component.html',
})
export class DeleteAccountModalComponent {
  private readonly authService = inject(AuthService);

  isOpen = input(false);

  closed = output<void>();
  deleted = output<void>();

  isLoading = signal(false);
  errorMessage = signal('');

  deleteAccount(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.authService.deleteAccount().subscribe({
      next: () => {
        this.isLoading.set(false);
        this.deleted.emit();
        this.close();
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.message || 'Failed to delete account. Please try again.');
      },
    });
  }

  close(): void {
    if (this.isLoading()) return;

    this.errorMessage.set('');
    this.closed.emit();
  }
}
