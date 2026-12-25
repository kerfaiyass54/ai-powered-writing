import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  TranslationHistoryApi,
  TranslationRecord,
} from '../../../core/services/translation-history.api';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: ` <section class="page">
    <p class="eyebrow">YOUR LANGUAGE LIBRARY</p>
    <h1>Translation history</h1>
    <p class="lead">Review, edit or delete translations saved to your account.</p>
    <div class="filter">
      <label>User ID<input [(ngModel)]="userId" placeholder="Enter your user ID" /></label
      ><button (click)="load()">Load history</button>
    </div>
    @if (error) {
      <p class="error">{{ error }}</p>
    }
    @if (loading) {
      <p>Loading…</p>
    } @else {
      @for (item of items; track item.id) {
        <article>
          <div>
            <small
              >{{ item.sourceLanguageId }} → {{ item.targetLanguageId }} ·
              {{ item.createdAt | date: 'medium' }}</small
            >
            <h3>{{ item.sourceText }}</h3>
            <p>{{ item.translatedText }}</p>
          </div>
          <div class="actions">
            <button class="light" (click)="edit(item)">Edit</button
            ><button class="danger" (click)="remove(item)">Delete</button>
          </div>
        </article>
      }
      @if (!items.length && userId) {
        <p class="empty">No saved translations.</p>
      }
    }
    @if (editing) {
      <div class="backdrop">
        <section class="dialog">
          <h2>Edit translation</h2>
          <label>Source text<textarea [(ngModel)]="form.sourceText" rows="3"></textarea></label
          ><label
            >Translated text<textarea [(ngModel)]="form.translatedText" rows="4"></textarea>
          </label>
          <footer>
            <button class="light" (click)="editing = null">Cancel</button
            ><button (click)="save()">Save</button>
          </footer>
        </section>
      </div>
    }
  </section>`,
  styles: [
    `
      :host {
        display: block;
        color: #29263e;
      }
      .page {
        max-width: 900px;
        margin: auto;
      }
      h1 {
        font-size: 2.5rem;
        letter-spacing: -0.06em;
        margin: 8px 0;
      }
      .eyebrow {
        color: #7964d7;
        font-size: 0.65rem;
        font-weight: 800;
        letter-spacing: 0.14em;
      }
      .lead,
      .empty {
        color: #858197;
        font-size: 0.8rem;
      }
      .filter {
        display: flex;
        align-items: end;
        gap: 10px;
        padding: 14px;
        margin: 18px 0;
        border: 1px solid #e9e7f0;
        border-radius: 12px;
        background: white;
      }
      .filter label {
        display: grid;
        flex: 1;
        gap: 6px;
        font-size: 0.74rem;
      }
      .filter input {
        padding: 10px;
        border: 1px solid #e5e2ed;
        border-radius: 8px;
      }
      .filter button,
      button {
        padding: 9px 13px;
        border: 0;
        border-radius: 8px;
        color: white;
        background: #7058d2;
        font-weight: 700;
        cursor: pointer;
      }
      article {
        display: flex;
        justify-content: space-between;
        gap: 15px;
        margin: 9px 0;
        padding: 16px;
        border: 1px solid #e9e7f0;
        border-radius: 12px;
        background: white;
      }
      article small {
        color: #827d94;
      }
      article h3 {
        margin: 8px 0;
        font-size: 0.85rem;
      }
      article p {
        white-space: pre-wrap;
        margin: 0;
        color: #6d687e;
        font-size: 0.78rem;
      }
      .actions {
        display: flex;
        gap: 6px;
        flex: none;
      }
      .light {
        background: white;
        border: 1px solid #e5e2ed;
        color: #5d5870;
      }
      .danger {
        background: #fff0f2;
        color: #b24b60;
      }
      .backdrop {
        position: fixed;
        inset: 0;
        display: grid;
        place-items: center;
        background: #17132966;
        z-index: 20;
      }
      .dialog {
        width: min(500px, calc(100% - 32px));
        padding: 22px;
        border-radius: 15px;
        background: white;
      }
      .dialog label {
        display: grid;
        gap: 6px;
        margin: 12px 0;
        font-size: 0.74rem;
      }
      .dialog textarea {
        padding: 10px;
        border: 1px solid #e5e2ed;
        border-radius: 8px;
        font: inherit;
      }
      .dialog footer {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
      }
      .error {
        color: #b24b60;
      }
    `,
  ],
})
export class UserTranslationHistory {
  private api = inject(TranslationHistoryApi);
  userId = '';
  items: TranslationRecord[] = [];
  loading = false;
  error = '';
  editing: TranslationRecord | null = null;
  form = { sourceText: '', translatedText: '' };
  load() {
    if (!this.userId.trim()) {
      this.error = 'Enter your user ID.';
      return;
    }
    this.loading = true;
    this.api.list(this.userId).subscribe({
      next: (v) => {
        this.items = v.items;
        this.loading = false;
      },
      error: () => {
        this.error = 'Could not load translation history.';
        this.loading = false;
      },
    });
  }
  edit(item: TranslationRecord) {
    this.editing = item;
    this.form = { sourceText: item.sourceText, translatedText: item.translatedText };
  }
  save() {
    if (!this.editing) return;
    const item = this.editing;
    this.api
      .update(item.id, {
        userId: item.userId,
        sourceLanguageId: item.sourceLanguageId,
        targetLanguageId: item.targetLanguageId,
        sourceText: this.form.sourceText,
        translatedText: this.form.translatedText,
        notes: item.notes,
      })
      .subscribe({
        next: () => {
          this.editing = null;
          this.load();
        },
        error: () => (this.error = 'Could not update translation.'),
      });
  }
  remove(item: TranslationRecord) {
    if (confirm('Delete this translation?'))
      this.api
        .delete(item.id, this.userId)
        .subscribe({
          next: () => this.load(),
          error: () => (this.error = 'Could not delete translation.'),
        });
  }
}
