import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { DiplomasService } from '../../core/services/diplomas/diplomas.service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-new-diploma',
  styleUrl: './new-diploma.component.css',
  templateUrl: './new-diploma.component.html',
})
export class NewDiplomaComponent {
  private readonly diplomasService = inject(DiplomasService);
  private readonly router = inject(Router);

  title = signal('');
  description = signal('');
  imageBase64 = signal<string | null>(null); // الصورة كـ string عشان تتبعت في الـ JSON
  previewUrl = signal<string | null>(null);
  isDragging = signal(false);

  saving = signal(false);
  error = signal<string | null>(null);

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.setFile(file);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(true);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file && file.type.startsWith('image/')) this.setFile(file);
  }

  private setFile(file: File): void {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string; // data:image/png;base64,....
      this.previewUrl.set(result);
      this.imageBase64.set(result);
    };
    reader.readAsDataURL(file);
  }

  cancel(): void {
    this.router.navigate(['/admin']);
  }

  save(): void {
    if (this.saving()) return;

    if (!this.title().trim()) {
      this.error.set('Title is required');
      return;
    }

    this.error.set(null);
    this.saving.set(true);

    const body = {
      title: this.title().trim(),
      description: this.description().trim(),
      image: this.imageBase64() ?? '',
    };

    this.diplomasService.createDiploma(body).subscribe({
      next: () => {
        this.saving.set(false);
        this.router.navigate(['/admin']);
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(err?.error?.message ?? 'Failed to create diploma');
      },
    });
  }
}
