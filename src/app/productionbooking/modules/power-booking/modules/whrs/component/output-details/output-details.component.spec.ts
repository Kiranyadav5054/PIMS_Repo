import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OutputDetailsComponent } from './output-details.component';

describe('OutputDetailsComponent', () => {
  let component: OutputDetailsComponent;
  let fixture: ComponentFixture<OutputDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OutputDetailsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OutputDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
