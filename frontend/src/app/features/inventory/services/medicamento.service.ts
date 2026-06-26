import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  Medicamento,
  MedicamentoFilters,
  MedicamentoPayload,
  PaginatedMedicamentos,
} from '../models/medicamento.model';

@Injectable({ providedIn: 'root' })
export class MedicamentoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/medicamentos`;

  list(filters: MedicamentoFilters = {}): Observable<PaginatedMedicamentos> {
    let params = new HttpParams();

    if (filters.page) params = params.set('page', filters.page);
    if (filters.limit) params = params.set('limit', filters.limit);
    if (filters.nombre) params = params.set('nombre', filters.nombre);
    if (filters.categoriaId) params = params.set('categoriaId', filters.categoriaId);

    return this.http.get<PaginatedMedicamentos>(this.baseUrl, { params });
  }

  getById(id: string): Observable<Medicamento> {
    return this.http.get<Medicamento>(`${this.baseUrl}/${id}`);
  }

  create(payload: MedicamentoPayload): Observable<Medicamento> {
    return this.http.post<Medicamento>(this.baseUrl, payload);
  }

  update(id: string, payload: MedicamentoPayload): Observable<Medicamento> {
    return this.http.put<Medicamento>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
