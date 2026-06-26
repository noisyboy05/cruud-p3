import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ProcessVentaPayload, VentaRegistrada } from '../models/venta.model';

@Injectable({ providedIn: 'root' })
export class VentaService {
  private readonly http = inject(HttpClient);

  process(payload: ProcessVentaPayload): Observable<VentaRegistrada> {
    return this.http.post<VentaRegistrada>(`${environment.apiUrl}/ventas`, payload);
  }
}
