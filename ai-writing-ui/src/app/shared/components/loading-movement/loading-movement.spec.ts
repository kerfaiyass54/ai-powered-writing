import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoadingMovement } from './loading-movement';

describe('LoadingMovement', () => {
  let component: LoadingMovement;
  let fixture: ComponentFixture<LoadingMovement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadingMovement],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadingMovement);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
