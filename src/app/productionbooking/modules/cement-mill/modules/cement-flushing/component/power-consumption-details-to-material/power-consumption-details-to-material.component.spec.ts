import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PowerConsumptionDetailsToMaterialComponent } from './power-consumption-details-to-material.component';

describe('PowerConsumptionDetailsToMaterialComponent', () => {
  let component: PowerConsumptionDetailsToMaterialComponent;
  let fixture: ComponentFixture<PowerConsumptionDetailsToMaterialComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PowerConsumptionDetailsToMaterialComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PowerConsumptionDetailsToMaterialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
