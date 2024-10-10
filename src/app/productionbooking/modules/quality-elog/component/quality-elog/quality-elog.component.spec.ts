import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SiloLevelElogComponent } from './silo-level-elog.component';

describe('SiloLevelElogComponent', () => {
  let component: SiloLevelElogComponent;
  let fixture: ComponentFixture<SiloLevelElogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SiloLevelElogComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SiloLevelElogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
