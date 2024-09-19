import { TestBed } from '@angular/core/testing';

import { ProjectHandlingService } from './project-handling.service';

describe('ProjectHandlingService', () => {
  let service: ProjectHandlingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProjectHandlingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
