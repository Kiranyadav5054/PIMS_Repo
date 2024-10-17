import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComponentConsumptionDetailsComponent } from './component-consumption-details.component';

describe('ComponentConsumptionDetailsComponent', () => {
  let component: ComponentConsumptionDetailsComponent;
  let fixture: ComponentFixture<ComponentConsumptionDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ComponentConsumptionDetailsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ComponentConsumptionDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
