import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SectionTypeManagementComponent } from './section-type-management.component';

describe('SectionTypeManagementComponent', () => {
  let component: SectionTypeManagementComponent;
  let fixture: ComponentFixture<SectionTypeManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SectionTypeManagementComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SectionTypeManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
