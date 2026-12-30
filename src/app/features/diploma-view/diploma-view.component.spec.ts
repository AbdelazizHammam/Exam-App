import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DiplomaViewComponent } from './diploma-view.component';

describe('DiplomaViewComponent', () => {
  let component: DiplomaViewComponent;
  let fixture: ComponentFixture<DiplomaViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DiplomaViewComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DiplomaViewComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
