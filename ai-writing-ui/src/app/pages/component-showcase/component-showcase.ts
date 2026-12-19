import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ChartPreview } from '../../shared/components/chart-preview/chart-preview';
import {
  CancelButton,
  ChartsTypes,
  DetailsPanel,
  DetailsUser,
  DialogConfirm,
  DialogGeneral,
  LoadingMovement,
  NavbarUser,
  PaginatedTable,
  Progress,
  SubmitButton,
} from '../../shared/components';
import type { ChartTypeOption, TableColumn } from '../../shared/components';

@Component({
  selector: 'app-component-showcase',
  imports: [
    RouterLink,
    ChartPreview,
    CancelButton,
    ChartsTypes,
    DetailsPanel,
    DetailsUser,
    DialogConfirm,
    DialogGeneral,
    LoadingMovement,
    NavbarUser,
    PaginatedTable,
    Progress,
    SubmitButton,
  ],
  templateUrl: './component-showcase.html',
  styleUrl: './component-showcase.css',
})
export class ComponentShowcase {
  readonly chartTypes: ChartTypeOption[] = [
    { id: 'bar', label: 'Bar', description: 'Compare values across categories', icon: '▥' },
    { id: 'line', label: 'Line', description: 'Show trends over time', icon: '⌁' },
    { id: 'area', label: 'Area', description: 'Filled trend visualization', icon: '◒' },
    { id: 'pie', label: 'Pie', description: 'Part-to-whole proportions', icon: '◔' },
    {
      id: 'doughnut',
      label: 'Doughnut',
      description: 'Proportions with a center space',
      icon: '◎',
    },
    { id: 'radar', label: 'Radar', description: 'Compare multiple dimensions', icon: '⬡' },
    { id: 'polarArea', label: 'Polar area', description: 'Compare radial segments', icon: '◉' },
    {
      id: 'scatter',
      label: 'Scatter',
      description: 'Explore two-variable relationships',
      icon: '⠿',
    },
    { id: 'bubble', label: 'Bubble', description: 'Visualize three variables', icon: '●' },
    { id: 'mixed', label: 'Mixed', description: 'Combine bar and line datasets', icon: '▤' },
  ];
  chartType = signal('bar');
  chartKey = signal(0);
  legend = signal(true);
  grid = signal(true);
  animation = signal(true);
  confirmOpen = signal(false);
  dialogOpen = signal(false);
  notice = signal('Ready to explore the component library.');
  columns: TableColumn[] = [
    { key: 'name', label: 'Component', sortable: true },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'status', label: 'Status' },
  ];
  rows = [
    { id: 1, name: 'Submit button', category: 'Actions', status: 'Ready' },
    { id: 2, name: 'Details panel', category: 'Content', status: 'Ready' },
    { id: 3, name: 'Paginated table', category: 'Data', status: 'Ready' },
    { id: 4, name: 'Chart preview', category: 'Visualization', status: 'Ready' },
    { id: 5, name: 'Dialog confirm', category: 'Overlay', status: 'Ready' },
  ];
  onChartType(id: string): void {
    this.chartType.set(id);
  }
  refresh(): void {
    this.chartKey.update((value) => value + 1);
    this.notice.set('Chart preview refreshed.');
  }
  onMenuAction(id: string): void {
    this.notice.set('Menu action selected: ' + id);
  }
  onPage(page: number): void {
    this.notice.set('Requested page ' + (page + 1) + '.');
  }
}
