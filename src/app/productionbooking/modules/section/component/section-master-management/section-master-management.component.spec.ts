import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SectionMasterManagementComponent } from './section-master-management.component';

describe('SectionMasterManagementComponent', () => {
  let component: SectionMasterManagementComponent;
  let fixture: ComponentFixture<SectionMasterManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SectionMasterManagementComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SectionMasterManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
