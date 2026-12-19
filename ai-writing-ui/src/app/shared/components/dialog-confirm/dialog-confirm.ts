import { Component, HostListener, input, output } from '@angular/core';
@Component({
  selector: 'app-dialog-confirm',
  templateUrl: './dialog-confirm.html',
  styleUrl: './dialog-confirm.css',
})
export class DialogConfirm {
  open = input(false);
  title = input('Are you sure?');
  message = input('This action cannot be undone.');
  confirmText = input('Confirm');
  cancelText = input('Cancel');
  tone = input<'neutral' | 'danger' | 'success'>('neutral');
  busy = input(false);
  closeOnBackdrop = input(true);
  showCancel = input(true);
  openChange = output<boolean>();
  confirmed = output<void>();
  cancelled = output<void>();
  @HostListener('document:keydown.escape') onEscape(): void {
    if (this.open() && !this.busy()) this.cancel();
  }
  cancel(): void {
    if (this.busy()) return;
    this.cancelled.emit();
    this.openChange.emit(false);
  }
  confirm(): void {
    if (this.busy()) return;
    this.confirmed.emit();
  }
  backdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget && this.closeOnBackdrop()) this.cancel();
  }
}
