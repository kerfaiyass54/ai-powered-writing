import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminLanguageRag } from './admin-language-rag';

describe('AdminLanguageRag', () => {
  let component: AdminLanguageRag;
  let fixture: ComponentFixture<AdminLanguageRag>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminLanguageRag],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminLanguageRag);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
