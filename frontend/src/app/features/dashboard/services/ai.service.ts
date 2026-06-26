import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface AIInsightResponse {
  analysis: string;
  provider: string;
}

@Injectable({ providedIn: 'root' })
export class AIService {
  private readonly http = inject(HttpClient);

  getInsights(): Observable<AIInsightResponse> {
    return this.http.get<AIInsightResponse>(`${environment.apiUrl}/ai/insights`);
  }
}
