import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MaterialWeighingElogNewComponent } from './material-weighing-elog-new.component';

describe('MaterialWeighingElogNewComponent', () => {
  let component: MaterialWeighingElogNewComponent;
  let fixture: ComponentFixture<MaterialWeighingElogNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MaterialWeighingElogNewComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MaterialWeighingElogNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
