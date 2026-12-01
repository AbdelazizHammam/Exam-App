import {
  Component,
  computed,
  HostListener,
  inject,
  OnInit,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { DiplomasService } from '../../../core/services/diplomas/diplomas.service';
import { isPlatformBrowser } from '@angular/common';
import { Diploma } from '../../../core/models/diplomas.interface';
import { ExamsService } from '../../../core/services/exams/exams.service';
import { Exam } from '../../../core/models/exams.interface';
import { Router } from '@angular/router';

@Component({
  imports: [],
  selector: 'app-card',
  styleUrl: './card.component.css',
  templateUrl: './card.component.html',
})
export class CardComponent implements OnInit {
  private readonly diplomasService = inject(DiplomasService);
  private readonly examsService = inject(ExamsService);
  private readonly id = inject(PLATFORM_ID);
  private readonly router = inject(Router);

  currentPage = signal(1);
  totalPages = signal(1);
  isLoading = signal(false);
  diplomas = signal<Diploma[]>([]);
  exams = signal<Exam[]>([]);
  ngOnInit(): void {
    if (isPlatformBrowser(this.id)) {
      this.getAllDiplomas();
      // this.getAllExams();
    }
  }

  goToDiploma(id: string): void {
    this.router.navigate(['/diploma', id]);
  }
  // getAllExams(): void {
  //   this.examsService.getAllExams().subscribe({
  //     next: (res) => {
  //       this.exams.set(res.payload.data);
  //     },
  //     error: (err) => {
  //       console.error(err);
  //     },
  //   });
  // }
  getAllDiplomas(): void {
    if (this.isLoading() || this.currentPage() > this.totalPages()) {
      return;
    }

    this.isLoading.set(true);

    this.diplomasService.getAllDiplomas(this.currentPage(), 6).subscribe({
      next: (res) => {
        setTimeout(() => {
          this.diplomas.update((oldDiplomas) => [...oldDiplomas, ...res.payload.data]);

          this.currentPage.set(res.payload.metadata.page + 1);
          this.totalPages.set(res.payload.metadata.totalPages);
          this.isLoading.set(false);
        }, 1000);
      },
      error: (err) => {
        console.error(err);
        this.isLoading.set(false);
      },
    });
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    if (!isPlatformBrowser(this.id)) return;

    const scrollPosition = window.innerHeight + window.scrollY;

    const pageHeight = document.documentElement.scrollHeight;

    if (
      scrollPosition >= pageHeight - 100 &&
      !this.isLoading() &&
      this.currentPage() <= this.totalPages()
    ) {
      this.getAllDiplomas();
    }
  }
}
