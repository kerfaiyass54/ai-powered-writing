import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
@Component({
  selector: 'app-progress',
  imports: [DecimalPipe],
  templateUrl: './progress.html',
  styleUrl: './progress.css',
})
export class Progress {
  value = input(0);
  max = input(100);
  label = input('Progress');
  showLabel = input(true);
  variant = input<'primary' | 'success' | 'warning' | 'danger' | 'gradient'>('gradient');
  size = input<'sm' | 'md' | 'lg'>('md');
  indeterminate = input(false);
  striped = input(false);
  animated = input(true);
  get percentage(): number {
    return Math.max(0, Math.min(100, (this.value() / Math.max(1, this.max())) * 100));
  }
}
