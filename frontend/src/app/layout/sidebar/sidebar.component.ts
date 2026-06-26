import { Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

interface NavItem {
  label: string;
  icon: string;
  route: string;
}

interface RoadmapItem {
  label: string;
  icon: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatIconModule],
  template: `
    <aside class="sidebar" [class.open]="mobileOpen()">
      <div class="brand">
        <div class="brand-icon">
          <mat-icon>local_pharmacy</mat-icon>
        </div>
        <div class="brand-copy">
          <span class="brand-name">PharmaDash</span>
          <span class="brand-tagline">Gestión farmacéutica</span>
        </div>
      </div>

      <nav class="nav">
        <span class="nav-label">Principal</span>
        @for (item of mainNav; track item.label) {
          <a
            class="nav-item"
            [routerLink]="item.route"
            routerLinkActive="active"
            (click)="navigate.emit()"
          >
            <mat-icon>{{ item.icon }}</mat-icon>
            <span>{{ item.label }}</span>
          </a>
        }
      </nav>

      <div class="roadmap" aria-label="Funcionalidades próximamente">
        <span class="roadmap-label">Próximamente</span>
        @for (item of roadmapItems; track item.label) {
          <div class="roadmap-item">
            <mat-icon>{{ item.icon }}</mat-icon>
            <span>{{ item.label }}</span>
          </div>
        }
      </div>

      <div class="profile">
        <div class="avatar">AD</div>
        <div class="profile-copy">
          <span class="profile-name">Administrador</span>
          <span class="profile-role">Farmacia central</span>
        </div>
      </div>
    </aside>

    @if (mobileOpen()) {
      <button class="backdrop" type="button" aria-label="Cerrar menú" (click)="navigate.emit()"></button>
    }
  `,
  styles: `
    .sidebar {
      position: fixed;
      inset: 0 auto 0 0;
      z-index: 40;
      width: var(--pd-sidebar-width);
      display: flex;
      flex-direction: column;
      padding: 1.25rem 1rem;
      background: var(--pd-surface);
      border-right: 1px solid var(--pd-border-light);
      transform: translateX(-100%);
      transition: transform var(--pd-transition);
    }

    .sidebar.open {
      transform: translateX(0);
      box-shadow: var(--pd-shadow-lg);
    }

    @media (min-width: 1024px) {
      .sidebar {
        transform: none;
        box-shadow: none;
      }
    }

    .backdrop {
      position: fixed;
      inset: 0;
      z-index: 30;
      border: none;
      background: rgba(15, 23, 42, 0.35);
      cursor: pointer;
    }

    @media (min-width: 1024px) {
      .backdrop {
        display: none;
      }
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 0.875rem;
      padding: 0.5rem 0.75rem 1.5rem;
    }

    .brand-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 42px;
      height: 42px;
      border-radius: var(--pd-radius-md);
      background: linear-gradient(135deg, var(--pd-primary), var(--pd-secondary));
      color: #fff;
      box-shadow: 0 8px 20px rgba(79, 70, 229, 0.25);
    }

    .brand-icon mat-icon {
      font-size: 22px;
      width: 22px;
      height: 22px;
    }

    .brand-name {
      display: block;
      font-size: 1rem;
      font-weight: 700;
      letter-spacing: -0.03em;
    }

    .brand-tagline {
      display: block;
      margin-top: 0.125rem;
      font-size: 0.75rem;
      color: var(--pd-text-muted);
    }

    .nav {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: 0.25rem;
      padding: 0 0.25rem;
    }

    .nav-label {
      margin: 1rem 0 0.5rem 0.75rem;
      font-size: 0.6875rem;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--pd-text-muted);
    }

    .nav-label:first-child {
      margin-top: 0;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      width: 100%;
      padding: 0.75rem 0.875rem;
      border: none;
      border-radius: var(--pd-radius-md);
      background: transparent;
      color: var(--pd-text-secondary);
      font-family: var(--pd-font);
      font-size: 0.875rem;
      font-weight: 500;
      text-align: left;
      cursor: pointer;
      transition: all var(--pd-transition);
      position: relative;
    }

    .nav-item mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .nav-item:hover:not(.active) {
      background: var(--pd-bg);
      color: var(--pd-text);
    }

    .nav-item.active {
      background: var(--pd-primary-soft);
      color: var(--pd-primary);
      font-weight: 600;
    }

    .nav-item.active::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 3px;
      height: 20px;
      border-radius: 0 4px 4px 0;
      background: var(--pd-primary);
    }

    .roadmap {
      margin-top: auto;
      padding: 0.75rem 0.25rem 0;
      border-top: 1px solid var(--pd-border-light);
    }

    .roadmap-label {
      display: block;
      margin: 0 0 0.5rem 0.75rem;
      font-size: 0.6875rem;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--pd-text-muted);
    }

    .roadmap-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.625rem 0.875rem;
      color: var(--pd-text-muted);
      font-size: 0.8125rem;
      font-weight: 500;
      opacity: 0.55;
      cursor: default;
      user-select: none;
      pointer-events: none;
    }

    .roadmap-item mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .profile {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-top: 1rem;
      padding: 0.875rem;
      border: 1px solid var(--pd-border-light);
      border-radius: var(--pd-radius-lg);
      background: var(--pd-bg);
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

    .profile-name {
      display: block;
      font-size: 0.875rem;
      font-weight: 600;
    }

    .profile-role {
      display: block;
      margin-top: 0.125rem;
      font-size: 0.75rem;
      color: var(--pd-text-muted);
    }
  `,
})
export class SidebarComponent {
  readonly mobileOpen = input(false);
  readonly navigate = output<void>();

  readonly mainNav: NavItem[] = [
    { label: 'Medicamentos', icon: 'inventory_2', route: '/medicamentos' },
    { label: 'Ventas', icon: 'point_of_sale', route: '/ventas' },
    { label: 'Dashboard', icon: 'insights', route: '/dashboard' },
  ];

  readonly roadmapItems: RoadmapItem[] = [
    { label: 'Reportes', icon: 'assessment' },
    { label: 'Configuración', icon: 'settings' },
  ];
}
