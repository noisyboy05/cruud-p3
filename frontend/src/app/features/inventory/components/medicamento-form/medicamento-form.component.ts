import { Component, effect, inject, input, OnInit, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Categoria, Medicamento, MedicamentoPayload } from '../../models/medicamento.model';
import { CategoriaService } from '../../services/categoria.service';

@Component({
  selector: 'app-medicamento-form',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatIconModule],
  template: `
    <form class="form-card" [formGroup]="form" (ngSubmit)="submit()">
      <div class="form-grid">
        <mat-form-field appearance="outline">
          <mat-label>SKU</mat-label>
          <input matInput formControlName="sku" />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Nombre</mat-label>
          <input matInput formControlName="nombre" />
        </mat-form-field>

        <mat-form-field appearance="outline" class="full">
          <mat-label>Categoría</mat-label>
          <mat-select formControlName="categoriaId">
            @for (categoria of categorias(); track categoria.id) {
              <mat-option [value]="categoria.id">{{ categoria.nombre }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Stock</mat-label>
          <input matInput type="number" formControlName="stock" />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Precio</mat-label>
          <input matInput type="number" formControlName="precio" />
        </mat-form-field>

        <mat-form-field appearance="outline" class="full">
          <mat-label>Fecha de caducidad</mat-label>
          <input matInput type="date" formControlName="fechaCaducidad" />
        </mat-form-field>
      </div>

      <div class="actions">
        <button class="pd-btn-primary" type="submit" [disabled]="form.invalid || loading()">
          @if (loading()) {
            <mat-icon class="spin">progress_activity</mat-icon>
          }
          {{ submitLabel() }}
        </button>
        <button class="pd-btn-secondary" type="button" (click)="cancelled.emit()">Cancelar</button>
      </div>
    </form>
  `,
  styles: `
    .form-card {
      max-width: 720px;
      padding: 1.25rem;
      border: 1px solid var(--pd-border-light);
      border-radius: var(--pd-radius-lg);
      background: #fcfdff;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.25rem 1rem;
    }

    .full {
      grid-column: 1 / -1;
    }

    .actions {
      display: flex;
      gap: 0.75rem;
      margin-top: 1.25rem;
      padding-top: 1.25rem;
      border-top: 1px solid var(--pd-border-light);
    }

    .spin {
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    @media (max-width: 700px) {
      .form-grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class MedicamentoFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly categoriaService = inject(CategoriaService);

  readonly medicamento = input<Medicamento | null>(null);
  readonly loading = input(false);
  readonly submitLabel = input('Guardar');

  readonly saved = output<MedicamentoPayload>();
  readonly cancelled = output<void>();

  readonly categorias = signal<Categoria[]>([]);

  readonly form = this.fb.nonNullable.group({
    sku: ['', Validators.required],
    nombre: ['', Validators.required],
    categoriaId: ['', Validators.required],
    stock: [0, [Validators.required, Validators.min(0)]],
    precio: [0, [Validators.required, Validators.min(0.01)]],
    fechaCaducidad: ['', Validators.required],
  });

  constructor() {
    effect(() => {
      const medicamento = this.medicamento();

      if (medicamento) {
        this.form.patchValue({
          sku: medicamento.sku,
          nombre: medicamento.nombre,
          categoriaId: medicamento.categoriaId,
          stock: medicamento.stock,
          precio: medicamento.precio,
          fechaCaducidad: medicamento.fechaCaducidad,
        });
      }
    });
  }

  ngOnInit(): void {
    this.categoriaService.list().subscribe({
      next: (categorias) => this.categorias.set(categorias),
    });
  }

  submit(): void {
    if (this.form.invalid) return;

    const raw = this.form.getRawValue();
    this.saved.emit({
      ...raw,
      stock: Number(raw.stock),
      precio: Number(raw.precio),
    });
  }
}
