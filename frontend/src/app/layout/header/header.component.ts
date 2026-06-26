import { Component, inject, output } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';

interface PageMeta {
  title: string;
  section: string;
  breadcrumb: string[];
}

const PAGE_META: Record<string, PageMeta> = {
  medicamentos: {
    title: 'Medicamentos',
    section: 'Inventario',
    breadcrumb: ['Inventario', 'Medicamentos'],
  },
  nuevo: {
    title: 'Nuevo medicamento',
    section: 'Inventario',
    breadcrumb: ['Inventario', 'Medicamentos', 'Nuevo'],
  },
  editar: {
    title: 'Editar medicamento',
    section: 'Inventario',
    breadcrumb: ['Inventario', 'Medicamentos', 'Editar'],
  },
  ventas: {
    title: 'Venta rápida',
    section: 'Operaciones',
    breadcrumb: ['Operaciones', 'Ventas'],
  },
  dashboard: {
    title: 'Dashboard',
    section: 'Analítica',
    breadcrumb: ['Analítica', 'Dashboard'],
  },
};

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <header class="header">
      <div class="left">
        <button class="menu-btn" type="button" aria-label="Abrir menú" (click)="menuToggle.emit()">
          <mat-icon>menu</mat-icon>
        </button>

        <div class="titles">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            @for (crumb of meta().breadcrumb; track crumb; let last = $last) {
              <span [class.active]="last">{{ crumb }}</span>
              @if (!last) {
                <mat-icon>chevron_right</mat-icon>
              }
            }
          </nav>
          <h1>{{ meta().title }}</h1>
        </div>
      </div>

      <div class="right">
        <label class="search" aria-label="Buscador global">
          <mat-icon>search</mat-icon>
          <input type="search" placeholder="Buscar en PharmaDash..." readonly tabindex="-1" />
        </label>

        <button class="icon-btn" type="button" aria-label="Notificaciones">
          <mat-icon>notifications_none</mat-icon>
        </button>

        <div class="avatar" aria-hidden="true">AD</div>
      </div>
    </header>
  `,
  styles: `
    .header {
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      min-height: var(--pd-header-height);
      padding: 0 1.5rem;
      background: rgba(255, 255, 255, 0.9);
      border-bottom: 1px solid var(--pd-border-light);
      backdrop-filter: blur(12px);
    }

    .left {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-width: 0;
    }

    .menu-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border: 1px solid var(--pd-border);
      border-radius: var(--pd-radius-md);
      background: var(--pd-surface);
      color: var(--pd-text-secondary);
      cursor: pointer;
    }

    @media (min-width: 1024px) {
      .menu-btn {
        display: none;
      }
    }

    .titles {
      min-width: 0;
    }

    .breadcrumb {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      margin-bottom: 0.125rem;
      font-size: 0.75rem;
      color: var(--pd-text-muted);
    }

    .breadcrumb mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }

    .breadcrumb .active {
      color: var(--pd-text-secondary);
      font-weight: 500;
    }

    h1 {
      font-size: 1.25rem;
      font-weight: 600;
      letter-spacing: -0.03em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .right {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .search {
      display: none;
      align-items: center;
      gap: 0.625rem;
      min-width: 280px;
      padding: 0.625rem 0.875rem;
      border: 1px solid var(--pd-border);
      border-radius: var(--pd-radius-md);
      background: var(--pd-bg);
      color: var(--pd-text-muted);
    }

    @media (min-width: 900px) {
      .search {
        display: flex;
      }
    }

    .search mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .search input {
      width: 100%;
      border: none;
      outline: none;
      background: transparent;
      font-family: var(--pd-font);
      font-size: 0.875rem;
      color: var(--pd-text-secondary);
    }

    .icon-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border: 1px solid var(--pd-border);
      border-radius: var(--pd-radius-md);
      background: var(--pd-surface);
      color: var(--pd-text-secondary);
      cursor: pointer;
      transition: all var(--pd-transition);
    }

    .icon-btn:hover {
      color: var(--pd-primary);
      border-color: #c7d2fe;
      background: var(--pd-primary-soft);
    }

    .avatar {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: 999px;
      background: linear-gradient(135deg, #e0e7ff, #c7d2fe);
      color: var(--pd-primary);
      font-size: 0.8125rem;
      font-weight: 700;
    }
  `,
})
export class HeaderComponent {
  private readonly router = inject(Router);

  readonly menuToggle = output<void>();

  readonly meta = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.resolveMeta()),
      startWith(this.resolveMeta()),
    ),
    { initialValue: this.resolveMeta() },
  );

  private resolveMeta(): PageMeta {
    const url = this.router.url;

    if (url.includes('/medicamentos/nuevo')) return PAGE_META['nuevo'];
    if (url.includes('/editar')) return PAGE_META['editar'];
    if (url.includes('/ventas')) return PAGE_META['ventas'];
    if (url.includes('/dashboard')) return PAGE_META['dashboard'];

    return PAGE_META['medicamentos'];
  }
}
