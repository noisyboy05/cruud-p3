import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { AIInsightSection, formatInsightMarkdown } from '../../utils/ai-insight.parser';

export interface AIInsightsDialogData {
  sections: AIInsightSection[];
  rawAnalysis: string;
  provider: string;
  generatedAt: Date;
}

@Component({
  selector: 'app-ai-insights-full-dialog',
  standalone: true,
  imports: [MatDialogModule, MatIconModule, DatePipe],
  template: `
    <div class="dialog">
      <header class="dialog-header">
        <div>
          <h2>AI Operational Insights</h2>
          <p>Análisis completo generado por el copiloto operativo.</p>
        </div>
        <button class="icon-btn" type="button" aria-label="Cerrar" (click)="close()">
          <mat-icon>close</mat-icon>
        </button>
      </header>

      <div class="dialog-body">
        @for (section of data.sections; track section.id) {
          <article class="section-card">
            <div class="section-head">
              <mat-icon>{{ section.icon }}</mat-icon>
              <h3>{{ section.title }}</h3>
            </div>
            @if (section.body) {
              <div class="markdown" [innerHTML]="render(section.body)"></div>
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

      <footer class="dialog-footer">
        <span>Proveedor: {{ data.provider }}</span>
        <span>Generado: {{ data.generatedAt | date: 'medium' }}</span>
      </footer>
    </div>
  `,
  styles: `
    .dialog {
      display: flex;
      flex-direction: column;
      max-height: 85vh;
    }

    .dialog-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
      padding: 1.5rem 1.5rem 1rem;
      border-bottom: 1px solid var(--pd-border-light);
    }

    .dialog-header h2 {
      font-size: 1.125rem;
      font-weight: 600;
    }

    .dialog-header p {
      margin: 0.35rem 0 0;
      font-size: 0.875rem;
      color: var(--pd-text-secondary);
    }

    .icon-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border: 1px solid var(--pd-border-light);
      border-radius: var(--pd-radius-sm);
      background: var(--pd-surface);
      color: var(--pd-text-secondary);
      cursor: pointer;
    }

    .dialog-body {
      overflow-y: auto;
      padding: 1rem 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.875rem;
    }

    .section-card {
      padding: 1rem 1.125rem;
      border: 1px solid var(--pd-border-light);
      border-radius: var(--pd-radius-lg);
      background: #fcfdff;
    }

    .section-head {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.625rem;
    }

    .section-head mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: var(--pd-primary);
    }

    .section-head h3 {
      font-size: 0.875rem;
      font-weight: 600;
    }

    .markdown :global(p) {
      margin: 0 0 0.5rem;
      font-size: 0.875rem;
      line-height: 1.65;
      color: var(--pd-text-secondary);
    }

    ul {
      margin: 0;
      padding-left: 1.125rem;
      font-size: 0.875rem;
      line-height: 1.6;
      color: var(--pd-text-secondary);
    }

    .dialog-footer {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem 1.25rem;
      padding: 0.875rem 1.5rem 1.25rem;
      border-top: 1px solid var(--pd-border-light);
      font-size: 0.75rem;
      color: var(--pd-text-muted);
    }
  `,
})
export class AiInsightsFullDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<AiInsightsFullDialogComponent>);
  private readonly sanitizer = inject(DomSanitizer);
  readonly data = inject<AIInsightsDialogData>(MAT_DIALOG_DATA);

  render(text: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(formatInsightMarkdown(text));
  }

  close(): void {
    this.dialogRef.close();
  }
}
