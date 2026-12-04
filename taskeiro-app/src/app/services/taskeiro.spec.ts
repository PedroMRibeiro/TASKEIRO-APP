import { TestBed } from '@angular/core/testing';
import { Taskeiro } from './taskeiro';

describe('Taskeiro', () => {
  let service: Taskeiro;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Taskeiro);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
