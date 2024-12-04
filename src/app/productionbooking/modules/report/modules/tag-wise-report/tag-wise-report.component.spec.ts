import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TagWiseReportComponent } from './tag-wise-report.component';

describe('TagWiseReportComponent', () => {
  let component: TagWiseReportComponent;
  let fixture: ComponentFixture<TagWiseReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TagWiseReportComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TagWiseReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
