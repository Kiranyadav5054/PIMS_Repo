import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductionToMaterialComponent } from './production-to-material.component';

describe('ProductionToMaterialComponent', () => {
  let component: ProductionToMaterialComponent;
  let fixture: ComponentFixture<ProductionToMaterialComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductionToMaterialComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ProductionToMaterialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
