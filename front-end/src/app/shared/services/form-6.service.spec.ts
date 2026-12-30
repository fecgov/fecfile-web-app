import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { testMockStore } from '../utils/unit-test.utils';
import { Form6Service } from './form-6.service';

describe('Form6Service', () => {
  let service: Form6Service;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), Form6Service, provideMockStore(testMockStore())],
    });

    service = TestBed.inject(Form6Service);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
