import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminTextCreate } from './admin-text-create';

describe('AdminTextCreate', () => {
  let component: AdminTextCreate;
  let fixture: ComponentFixture<AdminTextCreate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminTextCreate],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminTextCreate);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
