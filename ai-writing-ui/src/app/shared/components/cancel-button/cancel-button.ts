import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-cancel-button',
  templateUrl: './cancel-button.html',
  styleUrl: './cancel-button.css',
})
export class CancelButton {
  label = input('Cancel');
  disabled = input(false);
  loading = input(false);
  type = input<'button' | 'submit' | 'reset'>('button');
  variant = input<'ghost' | 'outline' | 'soft' | 'danger'>('ghost');
  size = input<'sm' | 'md' | 'lg'>('md');
  icon = input('');
  ariaLabel = input('');
  fullWidth = input(false);
  rounded = input(true);
  cancelled = output<void>();
  pressed = output<void>();
  activate(): void {
    if (!this.disabled() && !this.loading()) {
      this.pressed.emit();
      this.cancelled.emit();
    }
  }
}
