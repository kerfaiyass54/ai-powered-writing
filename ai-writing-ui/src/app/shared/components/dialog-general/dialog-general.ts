import { Component, ElementRef, effect, input, output, viewChild } from '@angular/core';

@Component({
  selector: 'app-dialog-general',
  templateUrl: './dialog-general.html',
  styleUrl: './dialog-general.css',
})
export class DialogGeneral {
  readonly dialogElement = viewChild.required<ElementRef<HTMLDialogElement>>('dialogElement');
  open = input(false);
  dialogId = input('exampleDialogDark');
  title = input('');
  subtitle = input('');
  size = input<'sm' | 'md' | 'lg' | 'xl' | 'full'>('md');
  closeOnBackdrop = input(true);
  closeOnEscape = input(true);
  showClose = input(true);

  openChange = output<boolean>();
  closed = output<void>();

  constructor() {
    effect(() => {
      const dialog = this.dialogElement().nativeElement;
      if (this.open() && !dialog.open) dialog.showModal();
      if (!this.open() && dialog.open) dialog.close();
    });
  }

  onCancel(event: Event): void {
    event.preventDefault();
    if (this.closeOnEscape()) this.close();
  }

  onNativeClose(): void {
    if (this.open()) {
      this.closed.emit();
      this.openChange.emit(false);
    }
  }

  backdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget && this.closeOnBackdrop()) this.close();
  }

  close(): void {
    this.closed.emit();
    this.openChange.emit(false);
  }
}
