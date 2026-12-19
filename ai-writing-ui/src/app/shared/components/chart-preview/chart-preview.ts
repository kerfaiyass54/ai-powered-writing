import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  effect,
  input,
} from '@angular/core';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-chart-preview',
  templateUrl: './chart-preview.html',
  styleUrl: './chart-preview.css',
})
export class ChartPreview implements AfterViewInit, OnDestroy {
  @ViewChild('canvas') canvas?: ElementRef<HTMLCanvasElement>;
  type = input('bar');
  title = input('Chart preview');
  showLegend = input(true);
  showGrid = input(true);
  animated = input(true);
  refreshKey = input(0);
  /** Optional native Chart.js data/options/plugins for complete customization. */
  chartData = input<any | null>(null);
  chartOptions = input<Record<string, any>>({});
  plugins = input<any[]>([]);
  private chart?: Chart;

  constructor() {
    effect(() => {
      this.type();
      this.showLegend();
      this.showGrid();
      this.animated();
      this.refreshKey();
      this.chartData();
      this.chartOptions();
      this.plugins();
      if (this.canvas) this.render();
    });
  }

  ngAfterViewInit(): void {
    this.render();
  }
  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private render(): void {
    if (!this.canvas) return;
    this.chart?.destroy();
    const requestedType = this.type();
    const isArea = requestedType === 'area';
    const isMixed = requestedType === 'mixed';
    const type = isArea ? 'line' : requestedType;
    const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const palette = ['#7165f5', '#28b7a5', '#f5a94b', '#ed7194', '#5c9be8', '#a78bfa'];
    const radial = ['pie', 'doughnut', 'polarArea', 'radar'].includes(type);
    const baseOptions: any = {
      responsive: true,
      maintainAspectRatio: false,
      animation: this.animated() ? { duration: 650, easing: 'easeOutQuart' } : false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          display: this.showLegend(),
          position: 'bottom',
          labels: { usePointStyle: true, boxWidth: 8, padding: 18 },
        },
        tooltip: {
          enabled: true,
          backgroundColor: '#22213a',
          padding: 12,
          cornerRadius: 9,
          usePointStyle: true,
        },
      },
      scales:
        type === 'radar'
          ? {
              r: {
                beginAtZero: true,
                grid: { display: this.showGrid(), color: '#edf0f6' },
                angleLines: { display: this.showGrid() },
              },
            }
          : radial
            ? {}
            : {
                x: {
                  grid: { display: this.showGrid(), color: '#edf0f6' },
                  ticks: { color: '#85869a' },
                },
                y: {
                  beginAtZero: true,
                  grid: { display: this.showGrid(), color: '#edf0f6' },
                  ticks: { color: '#85869a' },
                },
              },
    };
    const standardData = [18, 29, 24, 39, 34, 48];
    const previousData = [12, 19, 21, 26, 28, 33];
    const datasets: any[] =
      type === 'scatter'
        ? [
            {
              label: 'Dataset A',
              data: [
                { x: 1, y: 4 },
                { x: 2, y: 7 },
                { x: 3, y: 5 },
                { x: 4, y: 9 },
                { x: 5, y: 6 },
              ],
              backgroundColor: palette[0],
            },
            {
              label: 'Dataset B',
              data: [
                { x: 1, y: 2 },
                { x: 2, y: 5 },
                { x: 3, y: 3 },
                { x: 4, y: 6 },
                { x: 5, y: 4 },
              ],
              backgroundColor: palette[1],
            },
          ]
        : type === 'bubble'
          ? [
              {
                label: 'Bubble series',
                data: [
                  { x: 2, y: 5, r: 9 },
                  { x: 4, y: 7, r: 15 },
                  { x: 6, y: 4, r: 12 },
                  { x: 8, y: 8, r: 18 },
                ],
                backgroundColor: palette[0] + '99',
              },
            ]
          : type === 'pie' || type === 'doughnut' || type === 'polarArea'
            ? [
                {
                  label: 'Share',
                  data: [32, 24, 18, 14, 12],
                  backgroundColor: palette,
                  borderWidth: 0,
                  hoverOffset: 9,
                },
              ]
            : [
                {
                  label: 'Current period',
                  data: standardData,
                  backgroundColor: isArea ? palette[0] + '30' : palette[0] + 'bb',
                  borderColor: palette[0],
                  borderWidth: 2,
                  fill: isArea || type === 'radar',
                  tension: 0.38,
                  pointRadius: 3,
                  pointBackgroundColor: palette[0],
                  borderRadius: type === 'bar' ? 7 : 0,
                },
                {
                  label: 'Previous period',
                  data: previousData,
                  backgroundColor: palette[1] + '25',
                  borderColor: palette[1],
                  borderWidth: 2,
                  fill: false,
                  tension: 0.38,
                  pointRadius: 3,
                },
              ];
    const customOptions = this.chartOptions();
    const options: any = {
      ...baseOptions,
      ...customOptions,
      plugins: { ...baseOptions.plugins, ...(customOptions['plugins'] ?? {}) },
      scales: customOptions['scales'] ?? baseOptions.scales,
    };
    const defaultData = { labels, datasets };
    const data = this.chartData() ?? defaultData;
    const config: any = isMixed
      ? {
          type: 'bar',
          data: this.chartData() ?? {
            labels,
            datasets: [
              {
                type: 'bar',
                label: 'Volume',
                data: standardData,
                backgroundColor: palette[0] + 'aa',
                borderRadius: 7,
              },
              {
                type: 'line',
                label: 'Trend',
                data: previousData,
                borderColor: palette[1],
                backgroundColor: palette[1],
                tension: 0.4,
                yAxisID: 'y',
              },
            ],
          },
          options,
          plugins: this.plugins(),
        }
      : { type, data, options, plugins: this.plugins() };
    this.chart = new Chart(this.canvas.nativeElement, config);
  }

  exportPng(): void {
    const url = this.chart?.toBase64Image();
    if (!url) return;
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'chart-preview.png';
    anchor.click();
  }
}
