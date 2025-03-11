import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BisNormsComponent } from './bis-norms.component';

describe('BisNormsComponent', () => {
  let component: BisNormsComponent;
  let fixture: ComponentFixture<BisNormsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BisNormsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BisNormsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
