import { Component, computed, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CarritoItem } from '../models/venta.model';
import { VentaService } from '../services/venta.service';
import { VentaBusquedaComponent } from '../components/venta-busqueda/venta-busqueda.component';
import { VentaCarritoComponent } from '../components/venta-carrito/venta-carrito.component';

@Component({
  selector: 'app-venta-rapida-page',
  standalone: true,
  imports: [MatIconModule, VentaBusquedaComponent, VentaCarritoComponent],
  template: `
    <section class="pd-page">
      <div class="pd-card">
        <div class="pd-card-header">
          <div>
            <h2 class="pd-card-title">Punto de venta</h2>
            <p class="pd-card-subtitle">Agrega productos al carrito y procesa la venta en segundos.</p>
          </div>
        </div>

        <app-venta-busqueda (agregado)="agregarAlCarrito($event)" />

        <div class="cart-section">
          <app-venta-carrito [items]="carrito()" (remove)="quitarDelCarrito($event)" />
        </div>

        <div class="actions">
          <button
            class="pd-btn-primary"
            type="button"
            [disabled]="carrito().length === 0 || procesando()"
            (click)="procesarVenta()"
          >
            @if (procesando()) {
              <mat-icon class="spin">progress_activity</mat-icon>
            } @else {
              <mat-icon>point_of_sale</mat-icon>
            }
            Procesar venta
          </button>
          <button class="pd-btn-secondary" type="button" [disabled]="carrito().length === 0" (click)="limpiarCarrito()">
            <mat-icon>delete_sweep</mat-icon>
            Vaciar carrito
          </button>
        </div>
      </div>
    </section>
  `,
  styles: `
    .cart-section {
      margin-top: 1.25rem;
    }

    .actions {
      display: flex;
      gap: 0.75rem;
      margin-top: 1.25rem;
      padding-top: 1.25rem;
      border-top: 1px solid var(--pd-border-light);
      flex-wrap: wrap;
    }

    .pd-btn-primary mat-icon,
    .pd-btn-secondary mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .spin {
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
  `,
})
export class VentaRapidaPageComponent {
  private readonly ventaService = inject(VentaService);
  private readonly snackBar = inject(MatSnackBar);

  readonly carrito = signal<CarritoItem[]>([]);
  readonly procesando = signal(false);

  readonly total = computed(() =>
    this.carrito().reduce((sum, item) => sum + item.cantidad * item.precioUnitario, 0),
  );

  agregarAlCarrito(event: { medicamento: { id: string; nombre: string; sku: string; stock: number; precio: number }; cantidad: number }): void {
    const { medicamento, cantidad } = event;

    if (medicamento.stock <= 0) {
      this.snackBar.open('El medicamento no tiene stock disponible.', 'Cerrar', { duration: 4000 });
      return;
    }

    const existente = this.carrito().find((item) => item.medicamentoId === medicamento.id);
    const cantidadTotal = (existente?.cantidad ?? 0) + cantidad;

    if (cantidadTotal > medicamento.stock) {
      this.snackBar.open('La cantidad supera el stock disponible.', 'Cerrar', { duration: 4000 });
      return;
    }

    if (existente) {
      this.carrito.update((items) =>
        items.map((item) =>
          item.medicamentoId === medicamento.id ? { ...item, cantidad: cantidadTotal } : item,
        ),
      );
      return;
    }

    this.carrito.update((items) => [
      ...items,
      {
        medicamentoId: medicamento.id,
        nombre: medicamento.nombre,
        sku: medicamento.sku,
        stockDisponible: medicamento.stock,
        precioUnitario: medicamento.precio,
        cantidad,
      },
    ]);
  }

  quitarDelCarrito(medicamentoId: string): void {
    this.carrito.update((items) => items.filter((item) => item.medicamentoId !== medicamentoId));
  }

  limpiarCarrito(): void {
    this.carrito.set([]);
  }

  procesarVenta(): void {
    if (this.carrito().length === 0) return;

    const confirmed = window.confirm(`¿Confirmar venta por ${this.formatoMoneda(this.total())}?`);
    if (!confirmed) return;

    this.procesando.set(true);

    this.ventaService
      .process({
        lineas: this.carrito().map((item) => ({
          medicamentoId: item.medicamentoId,
          cantidad: item.cantidad,
        })),
      })
      .subscribe({
        next: (venta) => {
          this.procesando.set(false);
          this.carrito.set([]);
          this.snackBar.open(`Venta registrada. Total: ${this.formatoMoneda(venta.total)}`, 'Cerrar', {
            duration: 4000,
          });
        },
        error: (error) => {
          this.procesando.set(false);
          const message = error?.error?.message ?? 'No se pudo procesar la venta.';
          this.snackBar.open(message, 'Cerrar', { duration: 4000 });
        },
      });
  }

  private formatoMoneda(valor: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(valor);
  }
}
