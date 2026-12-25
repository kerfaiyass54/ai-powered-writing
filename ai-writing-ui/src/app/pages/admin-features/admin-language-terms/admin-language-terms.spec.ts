import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminLanguageTerms } from './admin-language-terms';

describe('AdminLanguageTerms', () => {
  let component: AdminLanguageTerms;
  let fixture: ComponentFixture<AdminLanguageTerms>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminLanguageTerms],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminLanguageTerms);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
