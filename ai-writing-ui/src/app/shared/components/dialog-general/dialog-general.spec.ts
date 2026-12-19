import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogGeneral } from './dialog-general';

describe('DialogGeneral', () => {
  let component: DialogGeneral;
  let fixture: ComponentFixture<DialogGeneral>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogGeneral],
    }).compileComponents();

    fixture = TestBed.createComponent(DialogGeneral);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
