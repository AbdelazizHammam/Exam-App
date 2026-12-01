import {
  Component,
  ElementRef,
  EventEmitter,
  OnDestroy,
  Output,
  effect,
  inject,
  viewChild,
} from '@angular/core';

import { Store } from '@ngrx/store';
import { Chart, registerables } from 'chart.js';

import { selectExamResult } from '../../exam/state/exam.selectors';

Chart.register(...registerables);

@Component({
  selector: 'app-result',
  standalone: true,
  imports: [],
  templateUrl: './result.component.html',
  styleUrl: './result.component.css',
})
export class ResultComponent implements OnDestroy {
  private readonly store = inject(Store);

  @Output() restart = new EventEmitter<void>();
  @Output() explore = new EventEmitter<void>();

  result = this.store.selectSignal(selectExamResult);

  resultChart = viewChild<ElementRef<HTMLCanvasElement>>('resultChart');

  private chart?: Chart;

  constructor() {
    effect(() => {
      const submission = this.result()?.submission;
      const canvas = this.resultChart()?.nativeElement;

      if (!submission || !canvas) {
        return;
      }

      this.chart?.destroy();

      this.chart = new Chart(canvas, {
        type: 'doughnut',

        data: {
          labels: ['Correct', 'Incorrect'],

          datasets: [
            {
              data: [submission.correctAnswers, submission.wrongAnswers],

              backgroundColor: ['#00bf8f', '#ff4d57'],

              borderWidth: 0,
              hoverOffset: 5,
            },
          ],
        },

        options: {
          responsive: true,
          maintainAspectRatio: false,

          cutout: '72%',

          plugins: {
            legend: {
              display: false,
            },

            tooltip: {
              enabled: true,
            },
          },
        },
      });
    });
  }

  get percentage(): number {
    const submission = this.result()?.submission;

    if (!submission || !submission.totalQuestions) {
      return 0;
    }

    return Math.round((submission.correctAnswers / submission.totalQuestions) * 100);
  }

  onRestart(): void {
    this.restart.emit();
  }

  onExplore(): void {
    this.explore.emit();
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }
}
