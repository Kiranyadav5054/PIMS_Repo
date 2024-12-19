import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AfrSpecificHeatComponent } from './afr-specific-heat.component';

describe('AfrSpecificHeatComponent', () => {
  let component: AfrSpecificHeatComponent;
  let fixture: ComponentFixture<AfrSpecificHeatComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AfrSpecificHeatComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AfrSpecificHeatComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
