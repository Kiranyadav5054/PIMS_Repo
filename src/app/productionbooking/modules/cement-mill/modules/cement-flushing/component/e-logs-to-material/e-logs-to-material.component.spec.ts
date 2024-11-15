import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ELogsToMaterialComponent } from './e-logs-to-material.component';

describe('ELogsToMaterialComponent', () => {
  let component: ELogsToMaterialComponent;
  let fixture: ComponentFixture<ELogsToMaterialComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ELogsToMaterialComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ELogsToMaterialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
