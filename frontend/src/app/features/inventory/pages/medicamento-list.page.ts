import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Medicamento, MedicamentoFilters } from '../models/medicamento.model';
import { MedicamentoService } from '../services/medicamento.service';
import { MedicamentoFiltersComponent } from '../components/medicamento-filters/medicamento-filters.component';
import { MedicamentoTableComponent } from '../components/medicamento-table/medicamento-table.component';
import { TableSkeletonComponent } from '../../../shared/components/table-skeleton/table-skeleton.component';

@Component({
  selector: 'app-medicamento-list-page',
  standalone: true,
  imports: [
    RouterLink,
    MatIconModule,
    MatPaginatorModule,
    MedicamentoFiltersComponent,
    MedicamentoTableComponent,
    TableSkeletonComponent,
  ],
  template: `
    <section class="pd-page">
      <div class="pd-card">
        <div class="pd-card-header">
          <div>
            <h2 class="pd-card-title">Inventario de medicamentos</h2>
            <p class="pd-card-subtitle">Administra stock, precios y alertas del catálogo farmacéutico.</p>
          </div>
          <a class="pd-btn-primary" routerLink="/medicamentos/nuevo">
            <mat-icon>add</mat-icon>
            Nuevo medicamento
          </a>
        </div>

        <div class="toolbar">
          <app-medicamento-filters (filtersChanged)="onFiltersChanged($event)" />
        </div>

        @if (loading()) {
          <app-table-skeleton [rows]="6" />
        } @else if (error()) {
          <div class="pd-state-center pd-state-error">
            <mat-icon>error_outline</mat-icon>
            <p class="pd-state-title">No se pudo cargar el inventario</p>
            <p class="pd-state-text">{{ error() }}</p>
          </div>
        } @else if (medicamentos().length === 0) {
          <div class="pd-state-center">
            <mat-icon>inventory_2</mat-icon>
            <p class="pd-state-title">Sin resultados</p>
            <p class="pd-state-text">No se encontraron medicamentos con los filtros actuales.</p>
          </div>
        } @else {
          <app-medicamento-table
            [medicamentos]="medicamentos()"
            (edit)="goEdit($event)"
            (remove)="confirmDelete($event)"
          />

          <mat-paginator
            class="paginator"
            [length]="total()"
            [pageIndex]="page() - 1"
            [pageSize]="limit()"
            [pageSizeOptions]="[10, 20, 50]"
            (page)="onPage($event)"
          />
        }
      </div>
    </section>
  `,
  styles: `
    .toolbar {
      margin-bottom: 1.25rem;
    }

    .paginator {
      margin-top: 1rem;
      border-top: 1px solid var(--pd-border-light);
      padding-top: 0.5rem;
    }

    .pd-state-center mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: var(--pd-text-muted);
    }

    .pd-state-error mat-icon {
      color: var(--pd-danger);
    }

    .pd-btn-primary mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
  `,
})
export class MedicamentoListPageComponent implements OnInit {
  private readonly medicamentoService = inject(MedicamentoService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly medicamentos = signal<Medicamento[]>([]);
  readonly total = signal(0);
  readonly page = signal(1);
  readonly limit = signal(10);

  private filters: MedicamentoFilters = { page: 1, limit: 10 };

  ngOnInit(): void {
    this.load();
  }

  onFiltersChanged(filters: { nombre?: string; categoriaId?: string }): void {
    this.filters = { ...this.filters, ...filters, page: 1 };
    this.page.set(1);
    this.load();
  }

  onPage(event: PageEvent): void {
    this.page.set(event.pageIndex + 1);
    this.limit.set(event.pageSize);
    this.filters = { ...this.filters, page: this.page(), limit: this.limit() };
    this.load();
  }

  goEdit(id: string): void {
    void this.router.navigate(['/medicamentos', id, 'editar']);
  }

  confirmDelete(medicamento: Medicamento): void {
    const confirmed = window.confirm(`¿Eliminar el medicamento "${medicamento.nombre}"?`);

    if (!confirmed) return;

    this.medicamentoService.delete(medicamento.id).subscribe({
      next: () => {
        this.snackBar.open('Medicamento eliminado correctamente.', 'Cerrar', { duration: 3000 });
        this.load();
      },
      error: (error) => {
        const message = error?.error?.message ?? 'No se pudo eliminar el medicamento.';
        this.snackBar.open(message, 'Cerrar', { duration: 4000 });
      },
    });
  }

  private load(): void {
    this.loading.set(true);
    this.error.set(null);

    this.medicamentoService.list(this.filters).subscribe({
      next: (result) => {
        this.medicamentos.set(result.items);
        this.total.set(result.total);
        this.page.set(result.page);
        this.limit.set(result.limit);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('No se pudieron cargar los medicamentos.');
        this.snackBar.open('Error al cargar medicamentos.', 'Cerrar', { duration: 4000 });
      },
    });
  }
}
