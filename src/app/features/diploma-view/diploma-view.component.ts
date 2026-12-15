import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { catchError, finalize, of, switchMap } from 'rxjs';

import { DiplomasService } from '../../core/services/diplomas/diplomas.service';
import { Diploma } from '../../core/models/diplomas.interface';

type DiplomaViewState = {
  loading: boolean;
  diploma: Diploma | null;
  error: boolean;
};

@Component({
  selector: 'app-diploma-view',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './diploma-view.component.html',
})
export class DiplomaViewComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly diplomasService = inject(DiplomasService);
  private readonly fb = inject(FormBuilder);

  diplomaId = signal<string | null>(null);
  actionError = signal<string | null>(null);

  immutableLoading = signal(false);
  deleteLoading = signal(false);

  editMode = signal(false);
  editLoading = signal(false);

  state = signal<DiplomaViewState>({
    loading: true,
    diploma: null,
    error: false,
  });

  editForm = this.fb.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    image: [''],
  });

  ngOnInit(): void {
    this.getId();
  }

  getId(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const id = params.get('id');

          this.diplomaId.set(id);

          if (!id) {
            this.state.set({
              loading: false,
              diploma: null,
              error: true,
            });

            return of(null);
          }

          this.state.set({
            loading: true,
            diploma: null,
            error: false,
          });

          return this.diplomasService.getDiploma(id).pipe(
            catchError((error) => {
              console.error('Get diploma error:', error);
              return of(null);
            }),
          );
        }),
      )
      .subscribe((diploma) => {
        this.state.set({
          loading: false,
          diploma,
          error: !diploma,
        });
      });
  }

  openEdit(): void {
    const diploma = this.state().diploma;

    if (!diploma || diploma.immutable) return;

    this.editForm.patchValue({
      title: diploma.title,
      description: diploma.description,
      image: diploma.image ?? '',
    });

    this.actionError.set(null);
    this.editMode.set(true);
  }

  cancelEdit(): void {
    this.editMode.set(false);
    this.actionError.set(null);
  }

  saveDiploma(): void {
    const diploma = this.state().diploma;
    const id = this.diplomaId();

    if (!diploma || !id || this.editForm.invalid || this.editLoading()) {
      this.editForm.markAllAsTouched();
      return;
    }

    const formValue = this.editForm.getRawValue();

    const updatedData = {
      ...diploma,
      title: formValue.title?.trim() ?? '',
      description: formValue.description?.trim() ?? '',
      image: formValue.image?.trim() ?? '',
    };

    this.editLoading.set(true);
    this.actionError.set(null);

    this.diplomasService
      .updateDiploma(id, updatedData as Diploma)
      .pipe(finalize(() => this.editLoading.set(false)))
      .subscribe({
        next: () => {
          this.state.update((current) => ({
            ...current,
            diploma: current.diploma
              ? {
                  ...current.diploma,
                  ...updatedData,
                }
              : null,
          }));

          this.editMode.set(false);
        },
        error: (error) => {
          console.error('Update diploma error:', error);

          this.actionError.set(error?.error?.message ?? 'Failed to update diploma');
        },
      });
  }

  toggleImmutable(): void {
    const diploma = this.state().diploma;
    if (!diploma || this.immutableLoading()) return;

    const newImmutable = !diploma.immutable;

    this.immutableLoading.set(true);
    this.actionError.set(null);

    this.diplomasService
      .immutableDiploma(diploma.id, newImmutable)
      .pipe(finalize(() => this.immutableLoading.set(false)))
      .subscribe({
        next: () => {
          this.state.update((current) => ({
            ...current,
            diploma: current.diploma ? { ...current.diploma, immutable: newImmutable } : null,
          }));
        },
        error: (error) => {
          console.error('Update immutable error:', error);
          this.actionError.set(error?.error?.message ?? 'Failed to update immutable status');
        },
      });
  }

  deleteDiploma(): void {
    const diploma = this.state().diploma;
    if (!diploma || this.deleteLoading()) return;

    if (!confirm(`Are you sure you want to delete "${diploma.title}"?`)) return;

    this.deleteLoading.set(true);
    this.actionError.set(null);

    this.diplomasService
      .deleteDiploma(diploma.id)
      .pipe(finalize(() => this.deleteLoading.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/admin/diplomas']),
        error: (error) => {
          console.error('Delete diploma error:', error);
          this.actionError.set(error?.error?.message ?? 'Failed to delete diploma');
        },
      });
  }
}
