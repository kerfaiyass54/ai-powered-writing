import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminFeatures } from './admin-features';

describe('AdminFeatures', () => {
  let component: AdminFeatures;
  let fixture: ComponentFixture<AdminFeatures>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminFeatures],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminFeatures);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
