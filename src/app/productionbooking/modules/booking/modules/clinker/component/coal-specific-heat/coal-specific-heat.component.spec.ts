import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CoalSpecificHeatComponent } from './coal-specific-heat.component';

describe('CoalSpecificHeatComponent', () => {
  let component: CoalSpecificHeatComponent;
  let fixture: ComponentFixture<CoalSpecificHeatComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CoalSpecificHeatComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CoalSpecificHeatComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
