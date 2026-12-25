import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserTranslationHistory } from './user-translation-history';

describe('UserTranslationHistory', () => {
  let component: UserTranslationHistory;
  let fixture: ComponentFixture<UserTranslationHistory>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserTranslationHistory],
    }).compileComponents();

    fixture = TestBed.createComponent(UserTranslationHistory);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
