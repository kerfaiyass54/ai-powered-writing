import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserWordLookup } from './user-word-lookup';

describe('UserWordLookup', () => {
  let component: UserWordLookup;
  let fixture: ComponentFixture<UserWordLookup>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserWordLookup],
    }).compileComponents();

    fixture = TestBed.createComponent(UserWordLookup);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
