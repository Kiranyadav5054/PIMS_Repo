import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AutoManualReportComponent } from './auto-manual-report.component';

describe('AutoManualReportComponent', () => {
  let component: AutoManualReportComponent;
  let fixture: ComponentFixture<AutoManualReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AutoManualReportComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AutoManualReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
