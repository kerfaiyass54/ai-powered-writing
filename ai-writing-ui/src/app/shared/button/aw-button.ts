import { Component, input, output } from '@angular/core';

@Component({
  selector: 'aw-button',
  standalone: true,
  template: `<button class="aw-button" [attr.type]="type()" [attr.name]="name() || null" [attr.value]="value() || null" [attr.form]="form() || null" [attr.formaction]="formAction() || null" [attr.formmethod]="formMethod() || null" [attr.aria-label]="ariaLabel() || null" [attr.aria-pressed]="pressed()" [disabled]="disabled() || loading()" [attr.autofocus]="autofocus() ? '' : null" [attr.tabindex]="tabIndex()" (click)="action.emit($event)">
    @if (loading()) { <span class="spinner" aria-hidden="true"></span> }
    <ng-content />
  </button>`,
  styleUrl: './aw-button.css'
})
export class AwButton {
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly name = input(''); readonly value = input(''); readonly form = input('');
  readonly formAction = input(''); readonly formMethod = input('');
  readonly ariaLabel = input(''); readonly pressed = input<boolean | null>(null);
  readonly disabled = input(false); readonly loading = input(false);
  readonly autofocus = input(false); readonly tabIndex = input(0);
  readonly action = output<MouseEvent>();
}
