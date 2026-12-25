import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminGrammarRag } from './admin-grammar-rag';

describe('AdminGrammarRag', () => {
  let component: AdminGrammarRag;
  let fixture: ComponentFixture<AdminGrammarRag>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminGrammarRag],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminGrammarRag);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
