import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TextRecord, TextsApi } from '../../core/services/texts.api';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page">
      <a class="back" routerLink="/admin/texts">← Back to texts</a>
      @if (error) {
        <p class="error" role="alert">{{ error }}</p>
      }
      @if (text) {
        <header class="heading">
          <div>
            <div class="eyebrow">TEXT DETAILS</div>
            <h1>{{ text.title }}</h1>
            <p>{{ text.description || 'No description provided' }}</p>
          </div>
          <div class="actions">
            <button type="button" class="secondary" (click)="exportText()">↓ Export</button
            ><button type="button" class="danger" (click)="confirmDelete()">Delete text</button>
          </div>
        </header>
        <section class="meta">
          <span
            ><small>TEXT ID</small><strong>{{ text.id }}</strong></span
          ><span
            ><small>CREATOR</small><strong>{{ text.creatorId }}</strong></span
          ><span
            ><small>CREATED</small><strong>{{ text.date | date: 'medium' }}</strong></span
          >
        </section>
        <section class="content-card">
          <header>
            <span>DOCUMENT CONTENT</span><span>{{ text.content.length }} characters</span>
          </header>
          <article class="document">{{ text.content }}</article>
        </section>
      } @else if (loading) {
        <div class="loading">Loading text…</div>
      }
    </section>
    @if (showDelete && text) {
      <div class="backdrop" (click)="showDelete = false">
        <section
          class="dialog"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-title"
          (click)="$event.stopPropagation()"
        >
          <span class="warning">!</span>
          <h2 id="delete-title">Delete this text?</h2>
          <p>
            <strong>{{ text.title }}</strong> will be permanently removed. This cannot be undone.
          </p>
          <div class="dialog-actions">
            <button class="secondary" (click)="showDelete = false">Cancel</button
            ><button class="danger" [disabled]="deleting" (click)="deleteText()">
              {{ deleting ? 'Deleting…' : 'Delete text' }}
            </button>
          </div>
        </section>
      </div>
    }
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
      .back {
        display: inline-block;
        margin-bottom: 20px;
        color: #705bd0;
        text-decoration: none;
        font-size: 0.75rem;
        font-weight: 750;
      }
      .back:hover {
        text-decoration: underline;
      }
      .heading {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        gap: 20px;
        margin-bottom: 22px;
      }
      .eyebrow {
        color: #7760d8;
        font-size: 0.59rem;
        font-weight: 850;
        letter-spacing: 0.14em;
      }
      .heading h1 {
        margin: 7px 0;
        font-size: clamp(1.8rem, 4vw, 2.7rem);
        letter-spacing: -0.06em;
      }
      .heading p {
        margin: 0;
        color: #858196;
        font-size: 0.8rem;
      }
      .actions {
        display: flex;
        gap: 8px;
      }
      .secondary,
      .danger {
        padding: 10px 14px;
        border: 1px solid #e6e3ef;
        border-radius: 10px;
        color: #625f75;
        background: white;
        font: inherit;
        font-size: 0.72rem;
        font-weight: 750;
        cursor: pointer;
      }
      .danger {
        border-color: #f1d9df;
        color: #bc4f67;
        background: #fff5f7;
      }
      .meta {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 10px;
        margin-bottom: 16px;
      }
      .meta span {
        display: grid;
        gap: 6px;
        padding: 15px;
        border: 1px solid #e9e7f0;
        border-radius: 13px;
        background: #fff;
      }
      .meta small {
        color: #a09bad;
        font-size: 0.54rem;
        font-weight: 850;
        letter-spacing: 0.1em;
      }
      .meta strong {
        overflow-wrap: anywhere;
        color: #4b4760;
        font-size: 0.7rem;
      }
      .content-card {
        overflow: hidden;
        border: 1px solid #e9e7f0;
        border-radius: 16px;
        background: #fff;
        box-shadow: 0 12px 32px #29234d08;
      }
      .content-card header {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        padding: 15px 19px;
        border-bottom: 1px solid #f0eef5;
        color: #9995a8;
        font-size: 0.56rem;
        font-weight: 850;
        letter-spacing: 0.1em;
      }
      .document {
        max-height: 62vh;
        overflow: auto;
        padding: 24px;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        color: #48445a;
        font-size: 0.83rem;
        line-height: 1.85;
        scrollbar-width: thin;
      }
      .loading {
        padding: 60px;
        text-align: center;
        color: #8b879a;
        font-size: 0.8rem;
      }
      .error {
        color: #b94f62;
        font-size: 0.75rem;
      }
      .backdrop {
        position: fixed;
        z-index: 60;
        inset: 0;
        display: grid;
        place-items: center;
        padding: 20px;
        background: #17142b80;
        backdrop-filter: blur(7px);
      }
      .dialog {
        width: min(100%, 410px);
        padding: 25px;
        border: 1px solid #eeeaf8;
        border-radius: 19px;
        background: white;
        box-shadow: 0 28px 80px #17142b40;
        text-align: center;
      }
      .warning {
        display: grid;
        place-items: center;
        width: 40px;
        height: 40px;
        margin: auto;
        border-radius: 13px;
        color: #c04d66;
        background: #fff0f3;
        font-weight: 900;
      }
      .dialog h2 {
        margin: 12px 0 5px;
        font-size: 1.2rem;
      }
      .dialog p {
        color: #817d91;
        font-size: 0.76rem;
        line-height: 1.6;
      }
      .dialog-actions {
        display: flex;
        justify-content: center;
        gap: 9px;
        margin-top: 18px;
      }
      button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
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
        .meta {
          grid-template-columns: 1fr;
        }
        .actions {
          width: 100%;
        }
        .actions button {
          flex: 1;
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
export class AdminTextDetail implements OnInit {
  private readonly api = inject(TextsApi);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  text: TextRecord | null = null;
  loading = true;
  error = '';
  showDelete = false;
  deleting = false;
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.api.get(id).subscribe({
      next: (value) => {
        this.text = value;
        this.loading = false;
      },
      error: () => {
        this.error = 'Text could not be found.';
        this.loading = false;
      },
    });
  }
  exportText(): void {
    if (!this.text) return;
    const blob = new Blob([this.text.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${this.text.title.replace(/[^a-z0-9-_]+/gi, '-').toLowerCase() || 'text'}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }
  confirmDelete(): void {
    this.showDelete = true;
  }
  deleteText(): void {
    if (!this.text) return;
    this.deleting = true;
    this.api.delete(this.text.id).subscribe({
      next: () => this.router.navigate(['/admin/texts']),
      error: () => {
        this.error = 'Delete failed. Please try again.';
        this.deleting = false;
        this.showDelete = false;
      },
    });
  }
}
