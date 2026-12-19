import { Component, input, output } from '@angular/core';

export type TableColumnType = 'text' | 'number' | 'currency' | 'date' | 'status' | 'category' | 'boolean';
export interface TableColumn {
  key: string;
  label: string;
  type?: TableColumnType;
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
  currency?: string;
}

@Component({ selector: 'app-paginated-table', templateUrl: './paginated-table.html', styleUrl: './paginated-table.css' })
export class PaginatedTable {
  columns = input<TableColumn[]>([]);
  rows = input<Record<string, unknown>[]>([]);
  pageSize = input(10);
  pageIndex = input(0);
  totalItems = input<number | null>(null);
  loading = input(false);
  emptyText = input('No records found.');
  selectable = input(false);
  maxHeight = input('24rem');
  caption = input('');
  rowKey = input('id');
  pageChange = output<number>();
  rowClick = output<Record<string, unknown>>();
  selectionChange = output<unknown[]>();
  sortChange = output<{ key: string; direction: 'asc' | 'desc' }>();
  selected: unknown[] = [];
  sortKey = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  get pageCount(): number {
    return Math.max(1, Math.ceil((this.totalItems() ?? this.rows().length) / Math.max(1, this.pageSize())));
  }
  get pageNumbers(): number[] {
    const start = Math.max(0, Math.min(this.pageIndex() - 2, this.pageCount - 5));
    return Array.from({ length: Math.min(5, this.pageCount) }, (_, i) => start + i);
  }
  value(row: Record<string, unknown>, key: string): unknown { return row[key]; }
  displayValue(row: Record<string, unknown>, column: TableColumn): string {
    const value = row[column.key];
    if (value === null || value === undefined || value === '') return '—';
    if (column.type === 'number' && typeof value === 'number') {
      return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value);
    }
    if (column.type === 'currency' && typeof value === 'number') {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency: column.currency || 'USD' }).format(value);
    }
    if (column.type === 'date') {
      const date = value instanceof Date ? value : new Date(String(value));
      return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
    }
    return String(value);
  }
  badgeClass(column: TableColumn, row: Record<string, unknown>): string {
    const value = String(row[column.key] ?? '').toLowerCase();
    if (column.type === 'boolean') return value === 'true' ? 'badge-success' : 'badge-muted';
    if (column.type === 'status') {
      if (['ready', 'active', 'success', 'completed', 'online'].includes(value)) return 'badge-success';
      if (['pending', 'in progress', 'processing', 'warning'].includes(value)) return 'badge-warning';
      if (['failed', 'error', 'blocked', 'offline'].includes(value)) return 'badge-danger';
      return 'badge-muted';
    }
    const palette = ['badge-violet', 'badge-blue', 'badge-teal', 'badge-orange', 'badge-pink'];
    let hash = 0;
    for (const char of value) hash = (hash * 31 + char.charCodeAt(0)) | 0;
    return palette[Math.abs(hash) % palette.length];
  }
  keyOf(row: Record<string, unknown>): unknown { return row[this.rowKey()]; }
  next(): void { if (this.pageIndex() + 1 < this.pageCount) this.pageChange.emit(this.pageIndex() + 1); }
  previous(): void { if (this.pageIndex() > 0) this.pageChange.emit(this.pageIndex() - 1); }
  go(page: number): void { if (page >= 0 && page < this.pageCount) this.pageChange.emit(page); }
  sort(column: TableColumn): void {
    if (!column.sortable) return;
    this.sortDirection = this.sortKey === column.key && this.sortDirection === 'asc' ? 'desc' : 'asc';
    this.sortKey = column.key;
    this.sortChange.emit({ key: column.key, direction: this.sortDirection });
  }
  toggle(row: Record<string, unknown>): void {
    const key = this.keyOf(row);
    this.selected = this.selected.includes(key) ? this.selected.filter(x => x !== key) : [...this.selected, key];
    this.selectionChange.emit(this.selected);
  }
  isSelected(row: Record<string, unknown>): boolean { return this.selected.includes(this.keyOf(row)); }
}