import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MedicamentoAlertaEstado } from '../../models/medicamento.model';

@Component({
  selector: 'app-estado-alerta-badge',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <div class="badges">
      @for (alerta of alertas(); track alerta) {
        <span class="badge" [class.critico]="alerta === 'STOCK_CRITICO'" [class.vencimiento]="alerta === 'VENCIMIENTO_PROXIMO'">
          <mat-icon>{{ icon(alerta) }}</mat-icon>
          {{ label(alerta) }}
        </span>
      }
    </div>
  `,
  styles: `
    .badges {
      display: flex;
      flex-wrap: wrap;
      gap: 0.375rem;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      padding: 0.3rem 0.55rem;
      border-radius: 999px;
      font-size: 0.6875rem;
      font-weight: 600;
      letter-spacing: 0.01em;
    }

    .badge mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }

    .critico {
      background: var(--pd-danger-soft);
      color: var(--pd-danger);
    }

    .vencimiento {
      background: var(--pd-warning-soft);
      color: #b45309;
    }
  `,
})
export class EstadoAlertaBadgeComponent {
  readonly alertas = input<MedicamentoAlertaEstado[]>([]);

  label(alerta: MedicamentoAlertaEstado): string {
    return alerta === 'STOCK_CRITICO' ? 'Stock crítico' : 'Vencimiento próximo';
  }

  icon(alerta: MedicamentoAlertaEstado): string {
    return alerta === 'STOCK_CRITICO' ? 'warning_amber' : 'schedule';
  }
}
