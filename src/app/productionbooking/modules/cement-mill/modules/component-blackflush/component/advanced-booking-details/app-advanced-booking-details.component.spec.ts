import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdvancedBookingDetails } from './app-advanced-booking-details.component';

describe('AdvancedBookingDetails', () => {
  let component: AdvancedBookingDetails;
  let fixture: ComponentFixture<AdvancedBookingDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AdvancedBookingDetails]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AdvancedBookingDetails);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
