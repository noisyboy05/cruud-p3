import { Component, input } from '@angular/core';

@Component({
  selector: 'app-table-skeleton',
  standalone: true,
  template: `
    <div class="skeleton-wrap">
      @for (row of rowsArray(); track row) {
        <div class="skeleton-row">
          <div class="pd-skeleton cell wide"></div>
          <div class="pd-skeleton cell"></div>
          <div class="pd-skeleton cell"></div>
          <div class="pd-skeleton cell short"></div>
        </div>
      }
    </div>
  `,
  styles: `
    .skeleton-wrap {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      padding: 0.5rem 0;
    }

    .skeleton-row {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 0.6fr;
      gap: 1rem;
    }

    .cell {
      height: 44px;
    }

    .cell.wide {
      height: 48px;
    }

    .cell.short {
      height: 36px;
    }
  `,
})
export class TableSkeletonComponent {
  readonly rows = input(5);

  rowsArray(): number[] {
    return Array.from({ length: this.rows() }, (_, index) => index);
  }
}
