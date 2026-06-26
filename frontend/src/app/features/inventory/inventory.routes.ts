import { Routes } from '@angular/router';
import { MedicamentoListPageComponent } from './pages/medicamento-list.page';
import { MedicamentoCreatePageComponent } from './pages/medicamento-create.page';
import { MedicamentoEditPageComponent } from './pages/medicamento-edit.page';

export const inventoryRoutes: Routes = [
  { path: '', redirectTo: 'medicamentos', pathMatch: 'full' },
  { path: 'medicamentos', component: MedicamentoListPageComponent },
  { path: 'medicamentos/nuevo', component: MedicamentoCreatePageComponent },
  { path: 'medicamentos/:id/editar', component: MedicamentoEditPageComponent },
];
