import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserFeatures } from './user-features';

describe('UserFeatures', () => {
  let component: UserFeatures;
  let fixture: ComponentFixture<UserFeatures>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserFeatures],
    }).compileComponents();

    fixture = TestBed.createComponent(UserFeatures);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
