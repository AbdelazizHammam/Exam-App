import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExamsViewTableComponent } from './exams-view-table.component';

describe('ExamsViewTableComponent', () => {
  let component: ExamsViewTableComponent;
  let fixture: ComponentFixture<ExamsViewTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExamsViewTableComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ExamsViewTableComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
