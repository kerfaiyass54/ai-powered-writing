import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  LanguageOption,
  LanguageTerm,
  LanguageTermsApi,
} from '../../../core/services/language-terms.api';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: ` <section class="page">
    <p class="eyebrow">LANGUAGE REFERENCE</p>
    <h1>Word lookup</h1>
    <p class="lead">Check a word's meaning, synonyms and usage examples.</p>
    <section class="panel">
      <label
        >Language<select [(ngModel)]="languageId">
          @for (l of languages; track l.id) {
            <option [value]="l.id">{{ l.name }}</option>
          }
        </select></label
      ><label
        >Word or phrase<input
          [(ngModel)]="word"
          (keyup.enter)="search()"
          placeholder="Enter a word…" /></label
      ><button [disabled]="loading || !word.trim() || !languageId" (click)="search()">
        Look up
      </button>
    </section>
    @if (error) {
      <p class="error">{{ error }}</p>
    }
    @for (t of results; track t.id) {
      <article>
        <h2>{{ t.meaning }}</h2>
        <p><b>Synonyms</b> · {{ t.synonym.join(', ') || 'No synonyms saved' }}</p>
        <p><b>Examples</b></p>
        <ul>
          @for (example of t.examples; track example) {
            <li>{{ example }}</li>
          }
        </ul>
      </article>
    }
    @if (searched && !results.length && !error) {
      <p class="empty">No saved meaning or synonym was found for this word.</p>
    }
  </section>`,
  styles: [
    `
      :host {
        display: block;
        color: #29263e;
      }
      .page {
        max-width: 760px;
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
      .panel {
        display: grid;
        gap: 12px;
        padding: 20px;
        margin: 18px 0;
        border: 1px solid #e9e7f0;
        border-radius: 14px;
        background: white;
      }
      .panel label {
        display: grid;
        gap: 6px;
        font-size: 0.75rem;
      }
      .panel input,
      .panel select {
        padding: 11px;
        border: 1px solid #e5e2ed;
        border-radius: 8px;
        font: inherit;
      }
      .panel button {
        justify-self: start;
        padding: 10px 15px;
        border: 0;
        border-radius: 9px;
        color: white;
        background: #7058d2;
        font-weight: 750;
      }
      .page article {
        padding: 17px;
        margin: 9px 0;
        border: 1px solid #e9e7f0;
        border-radius: 12px;
        background: white;
      }
      .page article h2 {
        margin: 0 0 9px;
        font-size: 1.05rem;
      }
      .page article p,
      .page article li {
        font-size: 0.78rem;
        color: #6d687e;
      }
      .error {
        color: #b24b60;
      }
    `,
  ],
})
export class UserWordLookup implements OnInit {
  private api = inject(LanguageTermsApi);
  languages: LanguageOption[] = [];
  languageId = '';
  word = '';
  results: LanguageTerm[] = [];
  loading = false;
  error = '';
  searched = false;
  ngOnInit() {
    this.api.languages().subscribe({
      next: (v) => {
        this.languages = v;
        this.languageId = v[0]?.id ?? '';
      },
      error: () => (this.error = 'Could not load languages.'),
    });
  }
  search() {
    this.loading = true;
    this.error = '';
    this.searched = true;
    this.api.lookup(this.languageId, this.word.trim()).subscribe({
      next: (v) => {
        this.results = v;
        this.loading = false;
      },
      error: () => {
        this.error = 'Word lookup failed.';
        this.loading = false;
      },
    });
  }
}
