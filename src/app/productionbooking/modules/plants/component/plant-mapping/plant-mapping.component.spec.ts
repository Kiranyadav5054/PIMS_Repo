import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlantMappingComponent } from './plant-mapping.component';

describe('PlantMappingComponent', () => {
  let component: PlantMappingComponent;
  let fixture: ComponentFixture<PlantMappingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PlantMappingComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PlantMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
