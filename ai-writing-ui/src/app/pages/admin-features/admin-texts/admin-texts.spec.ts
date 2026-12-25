import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminTexts } from './admin-texts';

describe('AdminTexts', () => {
  let component: AdminTexts;
  let fixture: ComponentFixture<AdminTexts>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminTexts],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminTexts);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
