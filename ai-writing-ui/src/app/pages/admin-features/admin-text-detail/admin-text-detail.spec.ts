import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminTextDetail } from './admin-text-detail';

describe('AdminTextDetail', () => {
  let component: AdminTextDetail;
  let fixture: ComponentFixture<AdminTextDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminTextDetail],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminTextDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
