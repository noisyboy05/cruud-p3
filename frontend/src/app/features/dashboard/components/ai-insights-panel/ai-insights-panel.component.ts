import { Component, computed, inject, signal } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AIService } from '../../services/ai.service';
import {
  AIInsightSection,
  parseAIInsight,
} from '../../utils/ai-insight.parser';
import {
  AIInsightsDialogData,
  AiInsightsFullDialogComponent,
} from '../ai-insights-full-dialog/ai-insights-full-dialog.component';

@Component({
  selector: 'app-ai-insights-panel',
  standalone: true,
  imports: [MatIconModule, MatDialogModule, MatSnackBarModule],
  template: `
    <aside class="ai-panel" aria-label="AI Operational Insights">
      <header class="panel-header">
        <div>
          <h2>AI Operational Insights</h2>
          <p class="subtitle">Powered by DeepSeek</p>
        </div>
        <div class="status" [class.connected]="isConnected()">
          <span class="dot" aria-hidden="true"></span>
          <span>{{ statusLabel() }}</span>
        </div>
      </header>

      <div class="panel-body">
        @if (loading()) {
          <div class="skeleton-wrap" aria-busy="true" aria-label="Generando análisis">
            <div class="shimmer bar"></div>
            <div class="shimmer card"></div>
            <div class="shimmer card short"></div>
            <div class="shimmer lines">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        } @else if (error()) {
          <div class="state error fade-in">
            <mat-icon>error_outline</mat-icon>
            <p class="state-title">No se pudo generar el análisis</p>
            <p class="state-text">{{ error() }}</p>
            <button class="pd-btn-primary" type="button" (click)="generarAnalisis()">
              Reintentar
            </button>
          </div>
        } @else if (sections().length) {
          <div class="sections fade-in">
            @for (section of sections(); track section.id) {
              <article class="insight-card">
                <div class="insight-head">
                  <mat-icon>{{ section.icon }}</mat-icon>
                  <h3>{{ section.title }}</h3>
                </div>
                @if (section.body) {
                  <p class="insight-body">{{ section.body }}</p>
                }
                @if (section.bullets.length) {
                  <ul>
                    @for (item of section.bullets; track item) {
                      <li>{{ item }}</li>
                    }
                  </ul>
                }
              </article>
            }
          </div>
        } @else {
          <div class="state empty fade-in">
            <div class="empty-icon">
              <mat-icon>auto_awesome</mat-icon>
            </div>
            <p class="state-title">AI listo para analizar la operación</p>
            <p class="state-text">
              Analiza inventario, ventas, riesgos y oportunidades utilizando información en tiempo
              real del sistema.
            </p>
            <button class="pd-btn-primary" type="button" (click)="generarAnalisis()">
              <mat-icon>psychology</mat-icon>
              Generar análisis
            </button>
          </div>
        }
      </div>

      @if (sections().length && !loading()) {
        <footer class="panel-footer">
          <button class="action-btn" type="button" (click)="generarAnalisis()">
            <mat-icon>refresh</mat-icon>
            Actualizar análisis
          </button>
          <button class="action-btn" type="button" (click)="copiarAnalisis()">
            <mat-icon>content_copy</mat-icon>
            Copiar análisis
          </button>
          <button class="action-btn primary" type="button" (click)="verAnalisisCompleto()">
            <mat-icon>open_in_full</mat-icon>
            Ver análisis completo
          </button>
        </footer>
      }
    </aside>
  `,
  styles: `
    .ai-panel {
      display: flex;
      flex-direction: column;
      width: var(--pd-ai-panel-width, 400px);
      height: 100%;
      background: var(--pd-surface);
      border-left: 1px solid var(--pd-border-light);
      box-shadow: -8px 0 24px rgba(15, 23, 42, 0.04);
      animation: slide-in 220ms cubic-bezier(0.4, 0, 0.2, 1);
    }

    @keyframes slide-in {
      from {
        transform: translateX(12px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    .panel-header {
      flex-shrink: 0;
      padding: 1.25rem 1.25rem 1rem;
      border-bottom: 1px solid var(--pd-border-light);
    }

    .panel-header h2 {
      font-size: 0.9375rem;
      font-weight: 600;
      letter-spacing: -0.02em;
    }

    .subtitle {
      margin: 0.25rem 0 0.75rem;
      font-size: 0.75rem;
      color: var(--pd-text-muted);
    }

    .status {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.25rem 0.625rem;
      border-radius: 999px;
      background: var(--pd-bg);
      font-size: 0.6875rem;
      font-weight: 600;
      letter-spacing: 0.02em;
      color: var(--pd-text-secondary);
      text-transform: uppercase;
    }

    .status .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--pd-text-muted);
    }

    .status.connected {
      background: var(--pd-success-soft);
      color: #047857;
    }

    .status.connected .dot {
      background: var(--pd-success);
    }

    .panel-body {
      flex: 1;
      overflow-y: auto;
      padding: 1rem 1.25rem;
    }

    .panel-footer {
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding: 0.875rem 1.25rem 1.25rem;
      border-top: 1px solid var(--pd-border-light);
      background: #fcfdff;
    }

    .action-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      width: 100%;
      min-height: 40px;
      padding: 0.5rem 0.875rem;
      border: 1px solid var(--pd-border-light);
      border-radius: var(--pd-radius-md);
      background: var(--pd-surface);
      color: var(--pd-text-secondary);
      font-family: var(--pd-font);
      font-size: 0.8125rem;
      font-weight: 500;
      cursor: pointer;
      transition: all var(--pd-transition);
    }

    .action-btn mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }

    .action-btn:hover {
      background: var(--pd-bg);
      color: var(--pd-text);
      border-color: var(--pd-border);
    }

    .action-btn.primary {
      background: var(--pd-primary-soft);
      border-color: transparent;
      color: var(--pd-primary);
      font-weight: 600;
    }

    .action-btn.primary:hover {
      background: #e0e7ff;
    }

    .state {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 0.5rem;
      padding: 2rem 0.75rem;
    }

    .empty-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 52px;
      height: 52px;
      border-radius: var(--pd-radius-lg);
      background: linear-gradient(135deg, #eef2ff, #e0e7ff);
      color: var(--pd-primary);
      margin-bottom: 0.25rem;
    }

    .empty-icon mat-icon {
      font-size: 26px;
      width: 26px;
      height: 26px;
    }

    .state-title {
      margin: 0;
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--pd-text);
    }

    .state-text {
      margin: 0 0 0.75rem;
      font-size: 0.8125rem;
      line-height: 1.6;
      color: var(--pd-text-secondary);
      max-width: 28ch;
    }

    .state.error mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: var(--pd-danger);
    }

    .pd-btn-primary {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .pd-btn-primary mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .sections {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .insight-card {
      padding: 0.875rem 1rem;
      border: 1px solid var(--pd-border-light);
      border-radius: var(--pd-radius-lg);
      background: #fcfdff;
      box-shadow: var(--pd-shadow-sm);
      transition: box-shadow var(--pd-transition), border-color var(--pd-transition);
    }

    .insight-card:hover {
      border-color: var(--pd-border);
      box-shadow: var(--pd-shadow-md);
    }

    .insight-head {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
    }

    .insight-head mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: var(--pd-primary);
    }

    .insight-head h3 {
      font-size: 0.8125rem;
      font-weight: 600;
    }

    .insight-body {
      margin: 0;
      font-size: 0.8125rem;
      line-height: 1.65;
      color: var(--pd-text-secondary);
    }

    ul {
      margin: 0.5rem 0 0;
      padding-left: 1.125rem;
      font-size: 0.8125rem;
      line-height: 1.55;
      color: var(--pd-text-secondary);
    }

    .skeleton-wrap {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .shimmer {
      position: relative;
      overflow: hidden;
      border-radius: var(--pd-radius-md);
      background: #eef2f7;
    }

    .shimmer::after {
      content: '';
      position: absolute;
      inset: 0;
      transform: translateX(-100%);
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.65), transparent);
      animation: shimmer 1.2s infinite;
    }

    @keyframes shimmer {
      100% {
        transform: translateX(100%);
      }
    }

    .bar {
      height: 14px;
      width: 55%;
    }

    .card {
      height: 88px;
    }

    .card.short {
      height: 64px;
    }

    .lines {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding: 0.875rem;
      background: transparent;
    }

    .lines::after {
      display: none;
    }

    .lines span {
      display: block;
      height: 10px;
      border-radius: 999px;
      background: #eef2f7;
      position: relative;
      overflow: hidden;
    }

    .lines span::after {
      content: '';
      position: absolute;
      inset: 0;
      transform: translateX(-100%);
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.65), transparent);
      animation: shimmer 1.2s infinite;
    }

    .lines span:nth-child(2) {
      width: 92%;
    }

    .lines span:nth-child(3) {
      width: 78%;
    }

    .fade-in {
      animation: fade-in 220ms ease;
    }

    @keyframes fade-in {
      from {
        opacity: 0;
        transform: translateY(4px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @media (max-width: 1023px) {
      .ai-panel {
        width: 340px;
      }
    }

    @media (max-width: 767px) {
      .ai-panel {
        position: fixed;
        inset: auto 0 0 0;
        width: 100%;
        height: min(78vh, 640px);
        border-left: none;
        border-top: 1px solid var(--pd-border-light);
        border-radius: var(--pd-radius-xl) var(--pd-radius-xl) 0 0;
        z-index: 35;
        box-shadow: 0 -12px 40px rgba(15, 23, 42, 0.12);
      }
    }
  `,
})
export class AiInsightsPanelComponent {
  private readonly aiService = inject(AIService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly loading = signal(false);
  readonly analysis = signal<string | null>(null);
  readonly provider = signal<string | null>(null);
  readonly error = signal<string | null>(null);
  readonly generatedAt = signal<Date | null>(null);

  readonly sections = computed<AIInsightSection[]>(() => {
    const text = this.analysis();
    return text ? parseAIInsight(text) : [];
  });

  readonly isConnected = computed(() => this.provider() === 'openrouter');
  readonly statusLabel = computed(() => (this.isConnected() ? 'Connected' : 'AI Ready'));

  generarAnalisis(): void {
    this.loading.set(true);
    this.error.set(null);

    this.aiService.getInsights().subscribe({
      next: (result) => {
        this.analysis.set(result.analysis);
        this.provider.set(result.provider);
        this.generatedAt.set(new Date());
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message ?? 'No se pudo generar el análisis.');
      },
    });
  }

  copiarAnalisis(): void {
    const text = this.analysis();
    if (!text) return;

    navigator.clipboard.writeText(text).then(
      () => this.snackBar.open('Análisis copiado al portapapeles.', 'Cerrar', { duration: 3000 }),
      () => this.snackBar.open('No se pudo copiar el análisis.', 'Cerrar', { duration: 3000 }),
    );
  }

  verAnalisisCompleto(): void {
    const rawAnalysis = this.analysis();
    const provider = this.provider();
    const generatedAt = this.generatedAt();

    if (!rawAnalysis || !provider || !generatedAt) return;

    const data: AIInsightsDialogData = {
      sections: this.sections(),
      rawAnalysis,
      provider,
      generatedAt,
    };

    this.dialog.open(AiInsightsFullDialogComponent, {
      data,
      maxWidth: '900px',
      width: 'min(900px, 92vw)',
      panelClass: 'ai-insights-dialog',
      autoFocus: false,
    });
  }
}
