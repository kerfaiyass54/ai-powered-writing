import { Component, ElementRef, effect, input, output, viewChild } from '@angular/core';

@Component({
  selector: 'app-dialog-confirm',
  templateUrl: './dialog-confirm.html',
  styleUrl: './dialog-confirm.css',
})
export class DialogConfirm {
  readonly dialogElement = viewChild<ElementRef<HTMLDialogElement>>('dialogElement');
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

  constructor() {
    effect(() => {
      const dialog = this.dialogElement()?.nativeElement;
      if (!dialog) return;
      if (this.open() && !dialog.open) dialog.showModal();
      if (!this.open() && dialog.open) dialog.close();
    });
  }

  onCancel(event: Event): void {
    event.preventDefault();
    if (!this.busy()) this.cancel();
  }

  onNativeClose(): void {
    if (this.open()) this.cancel();
  }

  cancel(): void {
    if (this.busy()) return;
    this.cancelled.emit();
    this.openChange.emit(false);
  }

  confirm(): void {
    if (!this.busy()) this.confirmed.emit();
  }

  backdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget && this.closeOnBackdrop()) this.cancel();
  }
}
