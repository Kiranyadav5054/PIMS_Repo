import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MaterialWeighingElogComponent } from './material-weighing-elog.component';

describe('MaterialWeighingElogComponent', () => {
  let component: MaterialWeighingElogComponent;
  let fixture: ComponentFixture<MaterialWeighingElogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MaterialWeighingElogComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MaterialWeighingElogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
