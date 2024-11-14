import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComponentConsumptionDetailsToMaterialComponent } from './component-consumption-details-to-material.component';

describe('ComponentConsumptionDetailsToMaterialComponent', () => {
  let component: ComponentConsumptionDetailsToMaterialComponent;
  let fixture: ComponentFixture<ComponentConsumptionDetailsToMaterialComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ComponentConsumptionDetailsToMaterialComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ComponentConsumptionDetailsToMaterialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
