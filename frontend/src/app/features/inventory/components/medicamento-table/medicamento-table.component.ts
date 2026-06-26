import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Medicamento } from '../../models/medicamento.model';
import { EstadoAlertaBadgeComponent } from '../estado-alerta-badge/estado-alerta-badge.component';

@Component({
  selector: 'app-medicamento-table',
  standalone: true,
  imports: [MatIconModule, CurrencyPipe, DatePipe, EstadoAlertaBadgeComponent],
  template: `
    <div class="datatable">
      <div class="datatable-head">
        <div class="col product">Medicamento</div>
        <div class="col">Categoría</div>
        <div class="col">Stock</div>
        <div class="col">Precio</div>
        <div class="col">Caducidad</div>
        <div class="col">Alertas</div>
        <div class="col actions">Acciones</div>
      </div>

      @for (item of medicamentos(); track item.id) {
        <div class="datatable-row" [class.has-alert]="item.alertas.length > 0">
          <div class="col product">
            <span class="sku">{{ item.sku }}</span>
            <span class="name">{{ item.nombre }}</span>
          </div>
          <div class="col">
            <span class="category-chip">{{ item.categoriaNombre }}</span>
          </div>
          <div class="col">
            <span class="stock" [class.low]="item.stock < 10">{{ item.stock }}</span>
          </div>
          <div class="col price">{{ item.precio | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}</div>
          <div class="col muted">{{ item.fechaCaducidad | date: 'yyyy-MM-dd' }}</div>
          <div class="col">
            <app-estado-alerta-badge [alertas]="item.alertas" />
          </div>
          <div class="col actions">
            <button class="pd-btn-icon" type="button" aria-label="Editar" (click)="edit.emit(item.id)">
              <mat-icon>edit</mat-icon>
            </button>
            <button class="pd-btn-icon danger" type="button" aria-label="Eliminar" (click)="remove.emit(item)">
              <mat-icon>delete_outline</mat-icon>
            </button>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .datatable {
      border: 1px solid var(--pd-border-light);
      border-radius: var(--pd-radius-lg);
      overflow: hidden;
      background: var(--pd-surface);
    }

    .datatable-head,
    .datatable-row {
      display: grid;
      grid-template-columns: minmax(180px, 2fr) 1.1fr 0.7fr 0.9fr 0.9fr 1.2fr 110px;
      gap: 1rem;
      align-items: center;
      padding: 0 1.25rem;
    }

    .datatable-head {
      min-height: 48px;
      background: #f8fafc;
      border-bottom: 1px solid var(--pd-border-light);
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--pd-text-muted);
    }

    .datatable-row {
      min-height: 72px;
      border-bottom: 1px solid var(--pd-border-light);
      transition: background var(--pd-transition);
    }

    .datatable-row:last-child {
      border-bottom: none;
    }

    .datatable-row:hover {
      background: #fcfdff;
    }

    .datatable-row.has-alert {
      background: linear-gradient(90deg, rgba(239, 68, 68, 0.03), transparent 40%);
    }

    .product {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      min-width: 0;
    }

    .sku {
      font-size: 0.75rem;
      font-weight: 500;
      color: var(--pd-text-muted);
      letter-spacing: 0.02em;
    }

    .name {
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--pd-text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .category-chip {
      display: inline-flex;
      padding: 0.35rem 0.65rem;
      border-radius: 999px;
      background: var(--pd-primary-soft);
      color: var(--pd-primary);
      font-size: 0.75rem;
      font-weight: 600;
    }

    .stock {
      display: inline-flex;
      min-width: 2rem;
      justify-content: center;
      padding: 0.25rem 0.5rem;
      border-radius: 999px;
      background: var(--pd-success-soft);
      color: var(--pd-success);
      font-size: 0.8125rem;
      font-weight: 700;
    }

    .stock.low {
      background: var(--pd-danger-soft);
      color: var(--pd-danger);
    }

    .price {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--pd-text);
    }

    .muted {
      font-size: 0.8125rem;
      color: var(--pd-text-secondary);
    }

    .actions {
      display: flex;
      gap: 0.5rem;
      justify-content: flex-end;
    }

    @media (max-width: 1100px) {
      .datatable {
        overflow-x: auto;
      }

      .datatable-head,
      .datatable-row {
        min-width: 980px;
      }
    }
  `,
})
export class MedicamentoTableComponent {
  readonly medicamentos = input<Medicamento[]>([]);
  readonly edit = output<string>();
  readonly remove = output<Medicamento>();
}
