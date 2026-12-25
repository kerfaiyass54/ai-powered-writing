import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminEmotionModels } from './admin-emotion-models';

describe('AdminEmotionModels', () => {
  let component: AdminEmotionModels;
  let fixture: ComponentFixture<AdminEmotionModels>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminEmotionModels],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminEmotionModels);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
