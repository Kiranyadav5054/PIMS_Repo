import { TestBed } from '@angular/core/testing';

import { SectionMappingService } from './section-mapping.service';

describe('SectionMappingService', () => {
  let service: SectionMappingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SectionMappingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
