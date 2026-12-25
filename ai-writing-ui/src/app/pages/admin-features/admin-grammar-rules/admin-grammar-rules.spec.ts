import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminGrammarRules } from './admin-grammar-rules';

describe('AdminGrammarRules', () => {
  let component: AdminGrammarRules;
  let fixture: ComponentFixture<AdminGrammarRules>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminGrammarRules],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminGrammarRules);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
