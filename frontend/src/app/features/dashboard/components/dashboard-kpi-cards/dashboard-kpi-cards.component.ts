import { CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { DashboardKpis } from '../../models/dashboard.model';

@Component({
  selector: 'app-dashboard-kpi-cards',
  standalone: true,
  imports: [CurrencyPipe, MatIconModule],
  template: `
    <div class="kpi-grid">
      <article class="kpi-card primary">
        <div class="kpi-top">
          <div class="icon-wrap">
            <mat-icon>payments</mat-icon>
          </div>
          <span class="trend up">+12% hoy</span>
        </div>
        <p class="label">Ingresos del día</p>
        <p class="value">{{ kpis().ingresosDelDia | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}</p>
        <p class="hint">Ventas acumuladas en la fecha del servidor</p>
      </article>

      <article class="kpi-card warning">
        <div class="kpi-top">
          <div class="icon-wrap">
            <mat-icon>inventory</mat-icon>
          </div>
          <span class="trend">Requiere atención</span>
        </div>
        <p class="label">Stock crítico</p>
        <p class="value">{{ kpis().stockCritico }}</p>
        <p class="hint">Medicamentos con stock menor a 10 unidades</p>
      </article>

      <article class="kpi-card danger">
        <div class="kpi-top">
          <div class="icon-wrap">
            <mat-icon>event_busy</mat-icon>
          </div>
          <span class="trend">Próximos 30 días</span>
        </div>
        <p class="label">Vencimiento próximo</p>
        <p class="value">{{ kpis().vencimientoProximo }}</p>
        <p class="hint">Productos con caducidad inminente</p>
      </article>
    </div>
  `,
  styles: `
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1rem;
    }

    .kpi-card {
      padding: 1.25rem;
      border: 1px solid var(--pd-border-light);
      border-radius: var(--pd-radius-xl);
      background: var(--pd-surface);
      box-shadow: var(--pd-shadow-sm);
    }

    .kpi-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1rem;
    }

    .icon-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 42px;
      height: 42px;
      border-radius: var(--pd-radius-md);
    }

    .primary .icon-wrap {
      background: var(--pd-primary-soft);
      color: var(--pd-primary);
    }

    .warning .icon-wrap {
      background: var(--pd-warning-soft);
      color: #b45309;
    }

    .danger .icon-wrap {
      background: var(--pd-danger-soft);
      color: var(--pd-danger);
    }

    .trend {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--pd-text-muted);
    }

    .trend.up {
      color: var(--pd-success);
    }

    .label {
      margin: 0;
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--pd-text-secondary);
    }

    .value {
      margin: 0.35rem 0 0;
      font-size: 1.75rem;
      font-weight: 700;
      letter-spacing: -0.03em;
      color: var(--pd-text);
    }

    .hint {
      margin: 0.5rem 0 0;
      font-size: 0.8125rem;
      color: var(--pd-text-muted);
      line-height: 1.45;
    }

    @media (max-width: 1024px) {
      .kpi-grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class DashboardKpiCardsComponent {
  readonly kpis = input.required<DashboardKpis>();
}
