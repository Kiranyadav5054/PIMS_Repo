import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PowerConsumptionDetailsComponent } from './power-consumption-details.component';

describe('PowerConsumptionDetailsComponent', () => {
  let component: PowerConsumptionDetailsComponent;
  let fixture: ComponentFixture<PowerConsumptionDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PowerConsumptionDetailsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PowerConsumptionDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
