import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ToteDetails } from './tote-details';

describe('ToteDetails', () => {
  let component: ToteDetails;
  let fixture: ComponentFixture<ToteDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToteDetails]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ToteDetails);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
