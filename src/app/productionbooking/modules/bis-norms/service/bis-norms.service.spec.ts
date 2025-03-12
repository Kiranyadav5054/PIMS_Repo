import { TestBed } from '@angular/core/testing';

import { BisNormsService } from './bis-norms.service';

describe('BisNormsService', () => {
  let service: BisNormsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BisNormsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
