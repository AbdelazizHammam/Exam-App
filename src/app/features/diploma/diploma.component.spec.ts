import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DiplomaComponent } from './diploma.component';

describe('DiplomaComponent', () => {
  let component: DiplomaComponent;
  let fixture: ComponentFixture<DiplomaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DiplomaComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DiplomaComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
