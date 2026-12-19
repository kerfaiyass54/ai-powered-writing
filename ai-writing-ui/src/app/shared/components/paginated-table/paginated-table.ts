import { Component, input, output } from '@angular/core';
export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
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
  value(row: Record<string, unknown>, key: string): unknown {
    return row[key];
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
  go(page: number): void {
    if (page >= 0 && page < this.pageCount) this.pageChange.emit(page);
  }
  sort(column: TableColumn): void {
    if (!column.sortable) return;
    this.sortDirection =
      this.sortKey === column.key && this.sortDirection === 'asc' ? 'desc' : 'asc';
    this.sortKey = column.key;
    this.sortChange.emit({ key: column.key, direction: this.sortDirection });
  }
  toggle(row: Record<string, unknown>): void {
    const key = this.keyOf(row);
    this.selected = this.selected.includes(key)
      ? this.selected.filter((x) => x !== key)
      : [...this.selected, key];
    this.selectionChange.emit(this.selected);
  }
  isSelected(row: Record<string, unknown>): boolean {
    return this.selected.includes(this.keyOf(row));
  }
}
