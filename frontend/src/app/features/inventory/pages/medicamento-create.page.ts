import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MedicamentoPayload } from '../models/medicamento.model';
import { MedicamentoService } from '../services/medicamento.service';
import { MedicamentoFormComponent } from '../components/medicamento-form/medicamento-form.component';

@Component({
  selector: 'app-medicamento-create-page',
  standalone: true,
  imports: [MedicamentoFormComponent],
  template: `
    <section class="pd-page">
      <div class="pd-card">
        <div class="pd-card-header">
          <div>
            <h2 class="pd-card-title">Registrar medicamento</h2>
            <p class="pd-card-subtitle">Completa la información para agregar un nuevo producto al inventario.</p>
          </div>
        </div>

        <app-medicamento-form
          [loading]="loading()"
          submitLabel="Crear medicamento"
          (saved)="create($event)"
          (cancelled)="cancel()"
        />
      </div>
    </section>
  `,
})
export class MedicamentoCreatePageComponent {
  private readonly medicamentoService = inject(MedicamentoService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  readonly loading = signal(false);

  create(payload: MedicamentoPayload): void {
    this.loading.set(true);

    this.medicamentoService.create(payload).subscribe({
      next: () => {
        this.snackBar.open('Medicamento creado correctamente.', 'Cerrar', { duration: 3000 });
        void this.router.navigate(['/medicamentos']);
      },
      error: (error) => {
        this.loading.set(false);
        const message = error?.error?.message ?? 'No se pudo crear el medicamento.';
        this.snackBar.open(message, 'Cerrar', { duration: 4000 });
      },
    });
  }

  cancel(): void {
    void this.router.navigate(['/medicamentos']);
  }
}
