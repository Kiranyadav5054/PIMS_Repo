import { TestBed } from '@angular/core/testing';

import { ProductionMasterService } from './production-master.service';

describe('ProductionMasterService', () => {
  let service: ProductionMasterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProductionMasterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
