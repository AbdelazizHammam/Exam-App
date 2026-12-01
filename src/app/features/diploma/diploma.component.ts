import { Component, inject, OnInit, signal } from '@angular/core';
import { SideBarComponent } from '../../shared/components/side-bar/side-bar.component';
import { DetailsCardComponent } from '../../shared/components/details-card/details-card.component';
import { ActivatedRoute } from '@angular/router';
import { DiplomasService } from '../../core/services/diplomas/diplomas.service';
import { ExamsService } from '../../core/services/exams/exams.service';
import { Location } from '@angular/common';

@Component({
  imports: [SideBarComponent, DetailsCardComponent],
  selector: 'app-diploma',
  styleUrl: './diploma.component.css',
  templateUrl: './diploma.component.html',
})
export class DiplomaComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly diplomasService = inject(DiplomasService);
  private readonly examsService = inject(ExamsService);
  private readonly location = inject(Location);

  diplomaTitle = signal('Diplomas');
  examTitle = signal('Exam');

  ngOnInit(): void {
    this.getID();
  }

  diplomaId = signal('');

  getID(): void {
    this.route.paramMap.subscribe({
      next: (params) => {
        const id = params.get('id');

        if (id) {
          this.diplomaId.set(id);
          this.getDiplomaTitle(id);
        }
      },
    });
  }

  getDiplomaTitle(id: string): void {
    this.diplomasService.getAllDiplomas().subscribe({
      next: (res) => {
        const diploma = res.payload.data.find((item: any) => item.id === id);

        this.diplomaTitle.set(diploma?.title ?? 'Diplomas');
      },
      error: (err) => console.error(err),
    });
  }
  getExamTitle(id: string): void {
    this.examsService.getAllExams(id).subscribe({
      next: (res) => {
        const exam = res.payload.data.find((item: any) => item.id === id);

        this.examTitle.set(exam?.title ?? 'Exam');
      },
      error: (err) => console.error(err),
    });
  }
  goBack(): void {
    this.location.back();
  }
}
