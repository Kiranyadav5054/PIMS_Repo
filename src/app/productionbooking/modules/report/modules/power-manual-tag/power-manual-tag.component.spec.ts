import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PowerManualTagComponent } from './power-manual-tag.component';

describe('PowerManualTagComponent', () => {
  let component: PowerManualTagComponent;
  let fixture: ComponentFixture<PowerManualTagComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PowerManualTagComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PowerManualTagComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
