import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExamViewComponent } from './exam-view.component';

describe('ExamViewComponent', () => {
  let component: ExamViewComponent;
  let fixture: ComponentFixture<ExamViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExamViewComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ExamViewComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
