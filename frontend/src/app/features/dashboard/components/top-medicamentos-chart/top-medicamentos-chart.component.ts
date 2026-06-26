import { Component, effect, ElementRef, input, OnDestroy, viewChild } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { TopMedicamentoVendido } from '../../models/dashboard.model';

Chart.register(...registerables);

@Component({
  selector: 'app-top-medicamentos-chart',
  standalone: true,
  template: `
    @if (items().length === 0) {
      <div class="empty">No hay ventas registradas para mostrar el Top 5.</div>
    } @else {
      <div class="chart-container">
        <canvas #chartCanvas aria-label="Gráfico Top 5 medicamentos vendidos"></canvas>
      </div>
    }
  `,
  styles: `
    .chart-container {
      position: relative;
      height: 340px;
      padding: 0.5rem 0.25rem 0;
    }

    .empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 3rem 1rem;
      border: 1px dashed var(--pd-border);
      border-radius: var(--pd-radius-lg);
      background: #fcfdff;
      text-align: center;
      color: var(--pd-text-secondary);
      font-size: 0.875rem;
    }
  `,
})
export class TopMedicamentosChartComponent implements OnDestroy {
  readonly items = input.required<TopMedicamentoVendido[]>();

  private readonly chartCanvas = viewChild<ElementRef<HTMLCanvasElement>>('chartCanvas');

  private chart?: Chart;

  constructor() {
    effect(() => {
      this.items();
      queueMicrotask(() => this.renderChart());
    });
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private renderChart(): void {
    const data = this.items();

    if (data.length === 0) {
      this.chart?.destroy();
      this.chart = undefined;
      return;
    }

    const canvas = this.chartCanvas()?.nativeElement;
    if (!canvas) return;

    const config: ChartConfiguration<'bar'> = {
      type: 'bar',
      data: {
        labels: data.map((item) => item.nombre),
        datasets: [
          {
            label: 'Unidades vendidas',
            data: data.map((item) => item.cantidadVendida),
            backgroundColor: '#4F46E5',
            borderRadius: 8,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { precision: 0 },
          },
        },
      },
    };

    this.chart?.destroy();
    this.chart = new Chart(canvas, config);
  }
}
