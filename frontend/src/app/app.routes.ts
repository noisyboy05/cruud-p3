import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'medicamentos', pathMatch: 'full' },
  {
    path: '',
    loadChildren: () =>
      import('./features/inventory/inventory.routes').then((m) => m.inventoryRoutes),
  },
  {
    path: '',
    loadChildren: () => import('./features/sales/sales.routes').then((m) => m.salesRoutes),
  },
  {
    path: '',
    loadChildren: () =>
      import('./features/dashboard/dashboard.routes').then((m) => m.dashboardRoutes),
  },
];
