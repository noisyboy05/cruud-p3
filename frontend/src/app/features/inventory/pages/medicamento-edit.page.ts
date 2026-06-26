import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Medicamento, MedicamentoPayload } from '../models/medicamento.model';
import { MedicamentoService } from '../services/medicamento.service';
import { MedicamentoFormComponent } from '../components/medicamento-form/medicamento-form.component';
import { TableSkeletonComponent } from '../../../shared/components/table-skeleton/table-skeleton.component';

@Component({
  selector: 'app-medicamento-edit-page',
  standalone: true,
  imports: [MatIconModule, MedicamentoFormComponent, TableSkeletonComponent],
  template: `
    <section class="pd-page">
      <div class="pd-card">
        <div class="pd-card-header">
          <div>
            <h2 class="pd-card-title">Editar medicamento</h2>
            <p class="pd-card-subtitle">Actualiza la información del producto seleccionado.</p>
          </div>
        </div>

        @if (loadingData()) {
          <app-table-skeleton [rows]="4" />
        } @else {
          <app-medicamento-form
            [medicamento]="medicamento()"
            [loading]="saving()"
            submitLabel="Guardar cambios"
            (saved)="update($event)"
            (cancelled)="cancel()"
          />
        }
      </div>
    </section>
  `,
})
export class MedicamentoEditPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly medicamentoService = inject(MedicamentoService);
  private readonly snackBar = inject(MatSnackBar);

  readonly medicamento = signal<Medicamento | null>(null);
  readonly loadingData = signal(true);
  readonly saving = signal(false);

  private medicamentoId = '';

  ngOnInit(): void {
    this.medicamentoId = this.route.snapshot.paramMap.get('id') ?? '';
    this.medicamentoService.getById(this.medicamentoId).subscribe({
      next: (medicamento) => {
        this.medicamento.set(medicamento);
        this.loadingData.set(false);
      },
      error: () => {
        this.loadingData.set(false);
        this.snackBar.open('No se pudo cargar el medicamento.', 'Cerrar', { duration: 4000 });
        void this.router.navigate(['/medicamentos']);
      },
    });
  }

  update(payload: MedicamentoPayload): void {
    this.saving.set(true);

    this.medicamentoService.update(this.medicamentoId, payload).subscribe({
      next: () => {
        this.snackBar.open('Medicamento actualizado correctamente.', 'Cerrar', { duration: 3000 });
        void this.router.navigate(['/medicamentos']);
      },
      error: (error) => {
        this.saving.set(false);
        const message = error?.error?.message ?? 'No se pudo actualizar el medicamento.';
        this.snackBar.open(message, 'Cerrar', { duration: 4000 });
      },
    });
  }

  cancel(): void {
    void this.router.navigate(['/medicamentos']);
  }
}
