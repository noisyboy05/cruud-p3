import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { DashboardKpis, TopMedicamentoVendido } from '../models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);

  getKpis(): Observable<DashboardKpis> {
    return this.http.get<DashboardKpis>(`${environment.apiUrl}/dashboard/kpis`);
  }

  getTopMedicamentos(): Observable<TopMedicamentoVendido[]> {
    return this.http.get<TopMedicamentoVendido[]>(`${environment.apiUrl}/dashboard/top-medicamentos`);
  }
}
