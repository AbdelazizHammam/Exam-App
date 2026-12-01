import { Component, HostListener, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { ExamsService } from '../../../core/services/exams/exams.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Exam } from '../../../core/models/exams.interface';
import { isPlatformBrowser } from '@angular/common';

@Component({
  imports: [],
  selector: 'app-details-card',
  styleUrl: './details-card.component.css',
  templateUrl: './details-card.component.html',
})
export class DetailsCardComponent implements OnInit {
  private readonly examsService = inject(ExamsService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  exams = signal<Exam[]>([]);
  currentPage = signal(1);
  totalPages = signal(1);
  isLoading = signal(false);
  id = signal<string | null>(null);
  ID = inject(PLATFORM_ID);

  ngOnInit(): void {
    this.getId();
  }

  getId(): void {
    this.route.paramMap.subscribe({
      next: (urlParam) => {
        const diplomaId = urlParam.get('id');

        this.id.set(diplomaId);

        if (diplomaId) {
          this.exams.set([]);
          this.currentPage.set(1);
          this.totalPages.set(1);

          this.getAllExams(diplomaId);
        }
      },
    });
  }

  getAllExams(id: string): void {
    if (this.isLoading() || this.currentPage() > this.totalPages()) {
      return;
    }

    this.isLoading.set(true);

    this.examsService.getAllExams(id, this.currentPage(), 6).subscribe({
      next: (res) => {
        const newExams = res.payload.data;

        this.exams.update((oldExams) => [
          ...oldExams,
          ...newExams.filter((newExam) => !oldExams.some((oldExam) => oldExam.id === newExam.id)),
        ]);

        this.currentPage.set(res.payload.metadata.page + 1);
        this.totalPages.set(res.payload.metadata.totalPages);

        this.isLoading.set(false);
      },

      error: (err) => {
        console.error(err);
        this.isLoading.set(false);
      },
    });
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    if (isPlatformBrowser(this.ID)) {
      const scrollPosition = window.innerHeight + window.scrollY;
      const pageHeight = document.documentElement.scrollHeight;

      if (
        scrollPosition >= pageHeight - 100 &&
        !this.isLoading() &&
        this.currentPage() <= this.totalPages()
      ) {
        const diplomaId = this.id();

        if (diplomaId) {
          this.getAllExams(diplomaId);
        }
      }
    }
  }
  goToExam(examId: string): void {
    const diplomaId = this.id();

    if (!diplomaId) return;

    this.router.navigate(['/exam', diplomaId, examId]);
  }
}
