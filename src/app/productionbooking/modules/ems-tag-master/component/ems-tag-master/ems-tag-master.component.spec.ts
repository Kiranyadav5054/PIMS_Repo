import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmsTagMasterComponent } from './ems-tag-master.component';

describe('EmsTagMasterComponent', () => {
  let component: EmsTagMasterComponent;
  let fixture: ComponentFixture<EmsTagMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EmsTagMasterComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EmsTagMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
