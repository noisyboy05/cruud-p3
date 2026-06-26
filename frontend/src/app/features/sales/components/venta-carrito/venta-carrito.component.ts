import { CurrencyPipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CarritoItem } from '../../models/venta.model';

@Component({
  selector: 'app-venta-carrito',
  standalone: true,
  imports: [MatIconModule, CurrencyPipe],
  template: `
    @if (items().length === 0) {
      <div class="empty">
        <mat-icon>shopping_cart_outlined</mat-icon>
        <p class="title">El carrito está vacío</p>
        <p class="text">Busca un medicamento y agrégalo para comenzar la venta.</p>
      </div>
    } @else {
      <div class="cart">
        <div class="cart-head">
          <span>Producto</span>
          <span>Cant.</span>
          <span>Precio</span>
          <span>Subtotal</span>
          <span></span>
        </div>

        @for (item of items(); track item.medicamentoId) {
          <div class="cart-row">
            <div class="product">
              <span class="name">{{ item.nombre }}</span>
              <span class="sku">{{ item.sku }}</span>
            </div>
            <span class="qty">{{ item.cantidad }}</span>
            <span class="price">{{ item.precioUnitario | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}</span>
            <span class="subtotal">{{ item.cantidad * item.precioUnitario | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}</span>
            <button class="pd-btn-icon danger" type="button" aria-label="Quitar" (click)="remove.emit(item.medicamentoId)">
              <mat-icon>close</mat-icon>
            </button>
          </div>
        }

        <div class="total-row">
          <span>Total de la venta</span>
          <strong>{{ total() | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}</strong>
        </div>
      </div>
    }
  `,
  styles: `
    .empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 2.5rem 1rem;
      border: 1px dashed var(--pd-border);
      border-radius: var(--pd-radius-lg);
      background: #fcfdff;
      text-align: center;
    }

    .empty mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: var(--pd-text-muted);
    }

    .title {
      margin: 0;
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--pd-text);
    }

    .text {
      margin: 0;
      font-size: 0.875rem;
      color: var(--pd-text-secondary);
    }

    .cart {
      border: 1px solid var(--pd-border-light);
      border-radius: var(--pd-radius-lg);
      overflow: hidden;
      background: var(--pd-surface);
    }

    .cart-head,
    .cart-row {
      display: grid;
      grid-template-columns: minmax(160px, 2fr) 0.6fr 0.9fr 0.9fr 48px;
      gap: 1rem;
      align-items: center;
      padding: 0 1rem;
    }

    .cart-head {
      min-height: 44px;
      background: #f8fafc;
      border-bottom: 1px solid var(--pd-border-light);
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--pd-text-muted);
    }

    .cart-row {
      min-height: 68px;
      border-bottom: 1px solid var(--pd-border-light);
      transition: background var(--pd-transition);
    }

    .cart-row:hover {
      background: #fcfdff;
    }

    .product {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
      min-width: 0;
    }

    .name {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--pd-text);
    }

    .sku {
      font-size: 0.75rem;
      color: var(--pd-text-muted);
    }

    .qty,
    .price,
    .subtotal {
      font-size: 0.875rem;
      color: var(--pd-text-secondary);
    }

    .subtotal {
      font-weight: 600;
      color: var(--pd-text);
    }

    .total-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem 1.25rem;
      background: var(--pd-primary-soft);
      color: var(--pd-text);
      font-size: 0.875rem;
    }

    .total-row strong {
      font-size: 1.125rem;
      color: var(--pd-primary);
    }

    @media (max-width: 800px) {
      .cart {
        overflow-x: auto;
      }

      .cart-head,
      .cart-row {
        min-width: 720px;
      }
    }
  `,
})
export class VentaCarritoComponent {
  readonly items = input<CarritoItem[]>([]);
  readonly remove = output<string>();

  total(): number {
    return this.items().reduce((sum, item) => sum + item.cantidad * item.precioUnitario, 0);
  }
}
