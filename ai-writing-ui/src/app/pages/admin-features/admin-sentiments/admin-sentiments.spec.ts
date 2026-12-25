import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminSentiments } from './admin-sentiments';

describe('AdminSentiments', () => {
  let component: AdminSentiments;
  let fixture: ComponentFixture<AdminSentiments>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminSentiments],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminSentiments);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
