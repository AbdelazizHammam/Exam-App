import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExamEditComponent } from './exam-edit.component';

describe('ExamEditComponent', () => {
  let component: ExamEditComponent;
  let fixture: ComponentFixture<ExamEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExamEditComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ExamEditComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
