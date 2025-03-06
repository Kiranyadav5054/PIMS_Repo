import { TestBed } from '@angular/core/testing';

import { EmsTagMasterService } from './ems-tag-master.service';

describe('EmsTagMasterService', () => {
  let service: EmsTagMasterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EmsTagMasterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
