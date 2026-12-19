import { Component, input, output } from '@angular/core';
export type TableColumnType =
  'text' | 'number' | 'currency' | 'date' | 'status' | 'category' | 'boolean';
export interface TableColumn {
  key: string;
  label: string;
  type?: TableColumnType;
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
  currency?: string;
}
@Component({
  selector: 'app-paginated-table',
  templateUrl: './paginated-table.html',
  styleUrl: './paginated-table.css',
})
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
    return Math.max(
      1,
      Math.ceil((this.totalItems() ?? this.rows().length) / Math.max(1, this.pageSize())),
    );
  }
  get pageNumbers(): number[] {
    const start = Math.max(0, Math.min(this.pageIndex() - 2, this.pageCount - 5));
    return Array.from({ length: Math.min(5, this.pageCount) }, (_, i) => start + i);
  }
  displayValue(row: Record<string, unknown>, column: TableColumn): string {
    const v = row[column.key];
    if (v === null || v === undefined || v === '') return '—';
    if (column.type === 'number' && typeof v === 'number')
      return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(v);
    if (column.type === 'currency' && typeof v === 'number')
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: column.currency || 'USD',
      }).format(v);
    if (column.type === 'date') {
      const d = v instanceof Date ? v : new Date(String(v));
      return Number.isNaN(d.getTime())
        ? String(v)
        : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(d);
    }
    return String(v);
  }
  badgeClass(column: TableColumn, row: Record<string, unknown>): string {
    const v = String(row[column.key] ?? '').toLowerCase();
    if (column.type === 'boolean') return v === 'true' ? 'badge-success' : 'badge-muted';
    if (column.type === 'status') {
      if (['ready', 'active', 'success', 'completed', 'online'].includes(v)) return 'badge-success';
      if (['pending', 'in progress', 'processing', 'warning'].includes(v)) return 'badge-warning';
      if (['failed', 'error', 'blocked', 'offline'].includes(v)) return 'badge-danger';
      return 'badge-muted';
    }
    const palette = ['badge-violet', 'badge-blue', 'badge-teal', 'badge-orange', 'badge-pink'];
    let h = 0;
    for (const c of v) h = (h * 31 + c.charCodeAt(0)) | 0;
    return palette[Math.abs(h) % palette.length];
  }
  keyOf(row: Record<string, unknown>): unknown {
    return row[this.rowKey()];
  }
  next(): void {
    if (this.pageIndex() + 1 < this.pageCount) this.pageChange.emit(this.pageIndex() + 1);
  }
  previous(): void {
    if (this.pageIndex() > 0) this.pageChange.emit(this.pageIndex() - 1);
  }
  go(p: number): void {
    if (p >= 0 && p < this.pageCount) this.pageChange.emit(p);
  }
  sort(c: TableColumn): void {
    if (!c.sortable) return;
    this.sortDirection = this.sortKey === c.key && this.sortDirection === 'asc' ? 'desc' : 'asc';
    this.sortKey = c.key;
    this.sortChange.emit({ key: c.key, direction: this.sortDirection });
  }
  toggle(r: Record<string, unknown>): void {
    const k = this.keyOf(r);
    this.selected = this.selected.includes(k)
      ? this.selected.filter((x) => x !== k)
      : [...this.selected, k];
    this.selectionChange.emit(this.selected);
  }
  isSelected(r: Record<string, unknown>): boolean {
    return this.selected.includes(this.keyOf(r));
  }
}
