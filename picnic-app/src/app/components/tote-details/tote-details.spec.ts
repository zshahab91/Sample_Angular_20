import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToteDetailsComponent } from './tote-details';


describe('ToteDetails', () => {
  let component: ToteDetailsComponent;
  let fixture: ComponentFixture<ToteDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToteDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ToteDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
