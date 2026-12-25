import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserTranslate } from './user-translate';

describe('UserTranslate', () => {
  let component: UserTranslate;
  let fixture: ComponentFixture<UserTranslate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserTranslate],
    }).compileComponents();

    fixture = TestBed.createComponent(UserTranslate);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
