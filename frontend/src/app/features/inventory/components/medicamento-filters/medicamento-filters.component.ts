import { Component, inject, OnInit, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { Categoria } from '../../models/medicamento.model';
import { CategoriaService } from '../../services/categoria.service';

@Component({
  selector: 'app-medicamento-filters',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatIconModule],
  template: `
    <form class="filters" [formGroup]="form">
      <mat-form-field appearance="outline" class="field">
        <mat-label>Buscar por nombre</mat-label>
        <mat-icon matPrefix>search</mat-icon>
        <input matInput formControlName="nombre" placeholder="Ej: Acetaminofén" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="field">
        <mat-label>Categoría</mat-label>
        <mat-select formControlName="categoriaId">
          <mat-option value="">Todas las categorías</mat-option>
          @for (categoria of categorias(); track categoria.id) {
            <mat-option [value]="categoria.id">{{ categoria.nombre }}</mat-option>
          }
        </mat-select>
      </mat-form-field>

      <button class="pd-btn-secondary" type="button" (click)="clear()">
        <mat-icon>filter_alt_off</mat-icon>
        Limpiar
      </button>
    </form>
  `,
  styles: `
    .filters {
      display: flex;
      flex-wrap: wrap;
      gap: 0.875rem;
      align-items: center;
      flex: 1;
    }

    .field {
      min-width: 220px;
      flex: 1 1 220px;
      margin: 0;
    }

    .pd-btn-secondary mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
  `,
})
export class MedicamentoFiltersComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly categoriaService = inject(CategoriaService);

  readonly categorias = signal<Categoria[]>([]);
  readonly filtersChanged = output<{ nombre?: string; categoriaId?: string }>();

  readonly form = this.fb.nonNullable.group({
    nombre: [''],
    categoriaId: [''],
  });

  ngOnInit(): void {
    this.categoriaService.list().subscribe({
      next: (categorias) => this.categorias.set(categorias),
    });

    this.form.valueChanges.pipe(debounceTime(300), distinctUntilChanged()).subscribe(() => {
      const { nombre, categoriaId } = this.form.getRawValue();
      this.filtersChanged.emit({
        nombre: nombre.trim() || undefined,
        categoriaId: categoriaId || undefined,
      });
    });
  }

  clear(): void {
    this.form.reset({ nombre: '', categoriaId: '' });
    this.filtersChanged.emit({});
  }
}
