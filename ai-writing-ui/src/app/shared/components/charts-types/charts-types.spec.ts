import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChartsTypes } from './charts-types';

describe('ChartsTypes', () => {
  let component: ChartsTypes;
  let fixture: ComponentFixture<ChartsTypes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChartsTypes],
    }).compileComponents();

    fixture = TestBed.createComponent(ChartsTypes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
