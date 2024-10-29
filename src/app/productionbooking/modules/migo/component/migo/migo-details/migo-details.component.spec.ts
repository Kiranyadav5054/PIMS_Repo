import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MigoDetailsComponent } from './migo-details.component';

describe('MigoDetailsComponent', () => {
  let component: MigoDetailsComponent;
  let fixture: ComponentFixture<MigoDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MigoDetailsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MigoDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
