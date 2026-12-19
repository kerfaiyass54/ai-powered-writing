import { Component, input, output } from '@angular/core';
@Component({
  selector: 'app-loading-movement',
  templateUrl: './loading-movement.html',
  styleUrl: './loading-movement.css',
})
export class LoadingMovement {
  label = input('Loading');
  description = input('Please wait while we prepare things.');
  variant = input<'spinner' | 'dots' | 'bars' | 'pulse'>('spinner');
  size = input<'sm' | 'md' | 'lg'>('md');
  progress = input<number | null>(null);
  showProgress = input(false);
  overlay = input(false);
  cancelable = input(false);
  cancelled = output<void>();
  cancel(): void {
    if (this.cancelable()) this.cancelled.emit();
  }
}
