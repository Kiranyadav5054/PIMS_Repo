import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExcelDesignComponent } from './excel-design.component';

describe('ExcelDesignComponent', () => {
  let component: ExcelDesignComponent;
  let fixture: ComponentFixture<ExcelDesignComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ExcelDesignComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ExcelDesignComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
