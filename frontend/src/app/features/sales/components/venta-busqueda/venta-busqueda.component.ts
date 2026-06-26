import { Component, inject, OnInit, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { debounceTime, distinctUntilChanged, switchMap, catchError, of } from 'rxjs';
import { Medicamento } from '../../../inventory/models/medicamento.model';
import { MedicamentoService } from '../../../inventory/services/medicamento.service';

@Component({
  selector: 'app-venta-busqueda',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    MatIconModule,
  ],
  template: `
    <form class="busqueda" [formGroup]="form" (ngSubmit)="agregar()">
      <mat-form-field appearance="outline" class="grow">
        <mat-label>Buscar medicamento</mat-label>
        <mat-icon matPrefix>search</mat-icon>
        <input matInput formControlName="busqueda" [matAutocomplete]="auto" placeholder="Nombre del producto" />
        <mat-autocomplete #auto="matAutocomplete" (optionSelected)="seleccionar($event.option.value)">
          @for (medicamento of resultados(); track medicamento.id) {
            <mat-option [value]="medicamento">
              <span class="option-name">{{ medicamento.nombre }}</span>
              <span class="option-meta">Stock: {{ medicamento.stock }}</span>
            </mat-option>
          }
        </mat-autocomplete>
      </mat-form-field>

      <mat-form-field appearance="outline" class="qty">
        <mat-label>Cantidad</mat-label>
        <input matInput type="number" formControlName="cantidad" min="1" />
      </mat-form-field>

      <button class="pd-btn-primary" type="submit" [disabled]="!seleccionado()">
        <mat-icon>add_shopping_cart</mat-icon>
        Agregar
      </button>
    </form>
  `,
  styles: `
    .busqueda {
      display: flex;
      gap: 0.875rem;
      flex-wrap: wrap;
      align-items: center;
      padding: 1rem;
      border: 1px solid var(--pd-border-light);
      border-radius: var(--pd-radius-lg);
      background: #fcfdff;
    }

    .grow {
      flex: 1;
      min-width: 260px;
      margin: 0;
    }

    .qty {
      width: 120px;
      margin: 0;
    }

    .option-name {
      display: block;
      font-weight: 600;
    }

    .option-meta {
      display: block;
      font-size: 0.75rem;
      color: var(--pd-text-muted);
    }

    .pd-btn-primary mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
  `,
})
export class VentaBusquedaComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly medicamentoService = inject(MedicamentoService);

  readonly agregado = output<{ medicamento: Medicamento; cantidad: number }>();

  readonly resultados = signal<Medicamento[]>([]);
  readonly seleccionado = signal<Medicamento | null>(null);

  readonly form = this.fb.nonNullable.group({
    busqueda: [''],
    cantidad: [1, [Validators.required, Validators.min(1)]],
  });

  ngOnInit(): void {
    this.form.controls.busqueda.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((nombre) =>
          this.medicamentoService.list({ nombre, limit: 10 }).pipe(
            catchError(() => of({ items: [], total: 0, page: 1, limit: 10 })),
          ),
        ),
      )
      .subscribe({
        next: (result) => this.resultados.set(result.items),
      });
  }

  seleccionar(medicamento: Medicamento): void {
    this.seleccionado.set(medicamento);
    this.form.controls.busqueda.setValue(medicamento.nombre);
  }

  agregar(): void {
    const medicamento = this.seleccionado();
    const cantidad = Number(this.form.controls.cantidad.value);

    if (!medicamento || !Number.isInteger(cantidad) || cantidad < 1) return;

    if (medicamento.stock <= 0) {
      return;
    }

    this.agregado.emit({ medicamento, cantidad });
    this.seleccionado.set(null);
    this.form.reset({ busqueda: '', cantidad: 1 });
    this.resultados.set([]);
  }
}
