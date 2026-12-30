import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NewDiplomaComponent } from './new-diploma.component';

describe('NewDiplomaComponent', () => {
  let component: NewDiplomaComponent;
  let fixture: ComponentFixture<NewDiplomaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewDiplomaComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(NewDiplomaComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
