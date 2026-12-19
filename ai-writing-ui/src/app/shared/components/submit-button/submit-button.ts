import { Component, input, output } from '@angular/core';
@Component({
  selector: 'app-submit-button',
  templateUrl: './submit-button.html',
  styleUrl: './submit-button.css',
})
export class SubmitButton {
  label = input('Submit');
  loadingText = input('Submitting…');
  successText = input('');
  disabled = input(false);
  loading = input(false);
  type = input<'button' | 'submit'>('submit');
  variant = input<'primary' | 'secondary' | 'outline' | 'danger'>('primary');
  size = input<'sm' | 'md' | 'lg'>('md');
  icon = input('');
  fullWidth = input(false);
  submitted = output<void>();
  pressed = output<void>();
  activate(): void {
    if (!this.disabled() && !this.loading()) {
      this.pressed.emit();
      this.submitted.emit();
    }
  }
}
