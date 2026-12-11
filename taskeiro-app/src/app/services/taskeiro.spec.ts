import { TestBed } from '@angular/core/testing';
import { TaskeiroService } from './taskeiro';

describe('Taskeiro', () => {
  let service: TaskeiroService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TaskeiroService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
