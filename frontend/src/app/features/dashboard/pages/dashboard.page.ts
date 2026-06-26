import { Component, inject, OnInit, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { forkJoin } from 'rxjs';
import { DashboardKpiCardsComponent } from '../components/dashboard-kpi-cards/dashboard-kpi-cards.component';
import { TopMedicamentosChartComponent } from '../components/top-medicamentos-chart/top-medicamentos-chart.component';
import { DashboardKpis, TopMedicamentoVendido } from '../models/dashboard.model';
import { DashboardService } from '../services/dashboard.service';
import { TableSkeletonComponent } from '../../../shared/components/table-skeleton/table-skeleton.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    MatIconModule,
    DashboardKpiCardsComponent,
    TopMedicamentosChartComponent,
    TableSkeletonComponent,
  ],
  template: `
    <section class="pd-page">
      @if (loading()) {
        <div class="pd-card">
          <app-table-skeleton [rows]="5" />
        </div>
      } @else if (error()) {
        <div class="pd-card pd-state-center pd-state-error">
          <mat-icon>insights</mat-icon>
          <p class="pd-state-title">No se pudieron cargar las métricas</p>
          <p class="pd-state-text">{{ error() }}</p>
        </div>
      } @else if (kpis()) {
        <app-dashboard-kpi-cards [kpis]="kpis()!" />

        <div class="pd-card chart-card">
          <div class="pd-card-header">
            <div>
              <h2 class="pd-card-title">Top 5 medicamentos vendidos</h2>
              <p class="pd-card-subtitle">Histórico completo de unidades vendidas por producto.</p>
            </div>
          </div>
          <app-top-medicamentos-chart [items]="topMedicamentos()" />
        </div>
      }
    </section>
  `,
  styles: `
    .chart-card {
      padding-top: 1.25rem;
    }

    .pd-state-center mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: var(--pd-danger);
    }
  `,
})
export class DashboardPageComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly kpis = signal<DashboardKpis | null>(null);
  readonly topMedicamentos = signal<TopMedicamentoVendido[]>([]);

  ngOnInit(): void {
    forkJoin({
      kpis: this.dashboardService.getKpis(),
      topMedicamentos: this.dashboardService.getTopMedicamentos(),
    }).subscribe({
      next: ({ kpis, topMedicamentos }) => {
        this.kpis.set(kpis);
        this.topMedicamentos.set(topMedicamentos);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('No se pudieron cargar las métricas del dashboard.');
      },
    });
  }
}
