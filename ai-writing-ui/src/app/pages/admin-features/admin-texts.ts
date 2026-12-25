import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TextPage, TextRecord, TextsApi } from '../../core/services/texts.api';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page">
      <div class="eyebrow"><span></span> CONTENT LIBRARY</div>
      <header class="heading">
        <div>
          <h1>Texts</h1>
          <p>Browse, inspect and curate the writing stored in your platform.</p>
        </div>
        <a class="primary" routerLink="/admin/texts/new">＋ Add text</a>
      </header>
      @if (error) {
        <p class="error" role="alert">{{ error }}</p>
      }
      <section class="card">
        <header class="card-head">
          <div>
            <h2>Text library</h2>
            <p>{{ total }} saved texts</p>
          </div>
          <span class="count">PAGE {{ page }}</span>
        </header>
        @if (loading) {
          <div class="empty">Loading texts…</div>
        } @else if (!texts.length) {
          <div class="empty">
            <h3>Your text library is empty</h3>
            <p>Add a text manually or import a CSV file to get started.</p>
            <a class="primary" routerLink="/admin/texts/new">Add your first text</a>
          </div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>TITLE</th>
                  <th>DESCRIPTION</th>
                  <th>DATE</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                @for (text of texts; track text.id) {
                  <tr>
                    <td class="id">{{ text.id.slice(0, 8) }}…</td>
                    <td>
                      <strong>{{ text.title }}</strong>
                    </td>
                    <td>{{ text.description || '—' }}</td>
                    <td>{{ text.date | date: 'mediumDate' }}</td>
                    <td>
                      <a class="view" [routerLink]="['/admin/texts', text.id]">View details →</a>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <footer class="pagination">
            <span
              >Showing {{ (page - 1) * size + 1 }}–{{ Math.min(page * size, total) }} of
              {{ total }}</span
            >
            <div>
              <button (click)="page = page - 1; load()" [disabled]="page === 1">Previous</button
              ><span>Page {{ page }} of {{ pages }}</span
              ><button (click)="page = page + 1; load()" [disabled]="page >= pages">Next</button>
            </div>
          </footer>
        }
      </section>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        color: #2d2942;
      }
      .page {
        animation: rise 0.4s ease both;
      }
      .eyebrow {
        display: flex;
        gap: 8px;
        align-items: center;
        color: #7760d8;
        font-size: 0.6rem;
        font-weight: 850;
        letter-spacing: 0.14em;
      }
      .eyebrow span {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #20b48e;
        box-shadow: 0 0 0 4px #20b48e20;
      }
      .heading {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 20px;
        margin: 14px 0 27px;
      }
      .heading h1 {
        margin: 0;
        font-size: clamp(2rem, 4vw, 3rem);
        letter-spacing: -0.07em;
      }
      .heading p {
        margin: 8px 0 0;
        color: #858196;
        font-size: 0.85rem;
      }
      .primary {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 11px 16px;
        border: 0;
        border-radius: 11px;
        color: #fff;
        background: linear-gradient(135deg, #8972ed, #644bd2);
        box-shadow: 0 8px 18px #745cdb30;
        text-decoration: none;
        font-size: 0.76rem;
        font-weight: 750;
      }
      .primary:hover {
        transform: translateY(-2px);
      }
      .card {
        overflow: hidden;
        border: 1px solid #e9e7f0;
        border-radius: 17px;
        background: #fff;
        box-shadow: 0 12px 32px #29234d08;
      }
      .card-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 20px 22px;
        border-bottom: 1px solid #f0eef5;
      }
      .card-head h2 {
        margin: 0;
        font-size: 0.98rem;
      }
      .card-head p {
        margin: 5px 0 0;
        color: #9692a5;
        font-size: 0.69rem;
      }
      .count {
        padding: 6px 9px;
        border-radius: 99px;
        color: #7863d1;
        background: #f4f1ff;
        font-size: 0.55rem;
        font-weight: 850;
        letter-spacing: 0.1em;
      }
      .table-wrap {
        overflow: auto;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        text-align: left;
      }
      th {
        padding: 12px 18px;
        color: #9995a8;
        background: #fbfaff;
        font-size: 0.55rem;
        letter-spacing: 0.1em;
      }
      td {
        padding: 15px 18px;
        border-top: 1px solid #f1eff5;
        color: #777488;
        font-size: 0.72rem;
      }
      td strong {
        color: #302d44;
        font-size: 0.78rem;
      }
      .id {
        font-family: monospace;
        color: #aaa5b7;
      }
      .view {
        color: #6b55d1;
        font-weight: 750;
        text-decoration: none;
        white-space: nowrap;
      }
      .view:hover {
        text-decoration: underline;
      }
      .pagination {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        padding: 15px 20px;
        border-top: 1px solid #f0eef5;
        color: #8b879a;
        font-size: 0.67rem;
      }
      .pagination > div {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .pagination button {
        padding: 8px 11px;
        border: 1px solid #e6e3ef;
        border-radius: 9px;
        color: #625f75;
        background: white;
        font: inherit;
        cursor: pointer;
      }
      .pagination button:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
      .empty {
        display: grid;
        place-items: center;
        min-height: 210px;
        padding: 24px;
        text-align: center;
        color: #8b879a;
        font-size: 0.75rem;
      }
      .empty h3 {
        margin: 0 0 5px;
        color: #302d44;
        font-size: 0.95rem;
      }
      .empty p {
        margin: 0 0 15px;
      }
      .error {
        padding: 11px 13px;
        border: 1px solid #f3d9df;
        border-radius: 10px;
        color: #b94f62;
        background: #fff5f7;
        font-size: 0.73rem;
      }
      @keyframes rise {
        from {
          opacity: 0;
          transform: translateY(8px);
        }
        to {
          opacity: 1;
          transform: none;
        }
      }
      @media (max-width: 650px) {
        .heading {
          align-items: flex-start;
          flex-direction: column;
        }
        .pagination {
          align-items: flex-start;
          flex-direction: column;
        }
        .pagination > div {
          width: 100%;
          justify-content: space-between;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .page {
          animation: none;
        }
      }
    `,
  ],
})
export class AdminTexts implements OnInit {
  private readonly api = inject(TextsApi);
  readonly Math = Math;
  texts: TextRecord[] = [];
  page = 1;
  size = 10;
  pages = 0;
  total = 0;
  loading = false;
  error = '';
  ngOnInit(): void {
    this.load();
  }
  load(): void {
    this.loading = true;
    this.error = '';
    this.api.list(this.page, this.size).subscribe({
      next: (result: TextPage) => {
        this.texts = result.items;
        this.total = result.total;
        this.pages = result.pages;
        this.loading = false;
      },
      error: () => {
        this.error = 'Could not load texts. Make sure the Text Service is running.';
        this.loading = false;
      },
    });
  }
}
