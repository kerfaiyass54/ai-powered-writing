import { Component, HostListener, input, output } from '@angular/core';
@Component({
  selector: 'app-dialog-general',
  templateUrl: './dialog-general.html',
  styleUrl: './dialog-general.css',
})
export class DialogGeneral {
  open = input(false);
  title = input('');
  subtitle = input('');
  size = input<'sm' | 'md' | 'lg' | 'xl' | 'full'>('md');
  closeOnBackdrop = input(true);
  closeOnEscape = input(true);
  showClose = input(true);
  openChange = output<boolean>();
  closed = output<void>();
  @HostListener('document:keydown.escape') onEscape(): void {
    if (this.open() && this.closeOnEscape()) this.close();
  }
  backdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget && this.closeOnBackdrop()) this.close();
  }
  close(): void {
    this.closed.emit();
    this.openChange.emit(false);
  }
}
