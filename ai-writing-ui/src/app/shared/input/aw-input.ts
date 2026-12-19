import { Component, input, output } from '@angular/core';

@Component({
  selector: 'aw-input',
  standalone: true,
  template: `<label class="field" [class.field-invalid]="invalid()" [class.field-disabled]="disabled()">
    @if (label()) { <span class="field-label">{{ label() }} @if(required()){<span aria-hidden="true">*</span>}</span> }
    <input class="control" [id]="id()" [type]="type()" [name]="name() || null" [value]="value()" [placeholder]="placeholder()" [autocomplete]="autocomplete()" [inputmode]="inputMode() || null" [attr.aria-label]="ariaLabel() || label() || null" [attr.aria-describedby]="describedBy() || null" [attr.aria-invalid]="invalid()" [required]="required()" [disabled]="disabled()" [readOnly]="readOnly()" [attr.min]="min() ?? null" [attr.max]="max() ?? null" [attr.step]="step() ?? null" [attr.minlength]="minLength() ?? null" [attr.maxlength]="maxLength() ?? null" [attr.pattern]="pattern() || null" [attr.accept]="accept() || null" [multiple]="multiple()" [attr.autofocus]="autofocus() ? '' : null" [attr.tabindex]="tabIndex()" (input)="inputValue.emit(($any($event.target)).value); inputEvent.emit($event)" (change)="change.emit($event)" (blur)="blur.emit($event)" (focus)="focus.emit($event)" />
    @if (hint()) { <span class="field-hint" [id]="describedBy() || null">{{ hint() }}</span> }
    @if (error()) { <span class="field-error" role="alert">{{ error() }}</span> }
  </label>`,
  styleUrl: './aw-input.css'
})
export class AwInput {
  readonly id=input(''); readonly label=input(''); readonly type=input('text');
  readonly name=input(''); readonly value=input(''); readonly placeholder=input('');
  readonly autocomplete=input('off'); readonly inputMode=input('');
  readonly ariaLabel=input(''); readonly describedBy=input(''); readonly hint=input(''); readonly error=input('');
  readonly required=input(false); readonly disabled=input(false); readonly readOnly=input(false);
  readonly invalid=input(false); readonly autofocus=input(false); readonly multiple=input(false);
  readonly min=input<string|number|null>(null); readonly max=input<string|number|null>(null); readonly step=input<string|number|null>(null);
  readonly minLength=input<number|null>(null); readonly maxLength=input<number|null>(null);
  readonly pattern=input(''); readonly accept=input(''); readonly tabIndex=input(0);
  readonly inputValue=output<string>(); readonly inputEvent=output<Event>(); readonly change=output<Event>();
  readonly blur=output<FocusEvent>(); readonly focus=output<FocusEvent>();
}
