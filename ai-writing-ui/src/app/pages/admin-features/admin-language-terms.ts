import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  LanguageOption,
  LanguageTerm,
  LanguageTermsApi,
} from '../../core/services/language-terms.api';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: ` <section class="page">
    <p class="eyebrow">TERMINOLOGY LIBRARY</p>
    <header>
      <div>
        <h1>Language terms</h1>
        <p>Manage meanings, synonyms and examples for each language.</p>
      </div>
      <button (click)="open()">＋ Add term</button>
    </header>
    <label class="filter"
      >Language<select [(ngModel)]="languageId" (change)="load()">
        <option value="">All languages</option>
        @for (l of languages; track l.id) {
          <option [value]="l.id">{{ l.name }} · {{ l.country }}</option>
        }
      </select></label
    >
    @if (error) {
      <p class="error">{{ error }}</p>
    }
    @if (loading) {
      <p>Loading terms…</p>
    } @else {
      @for (t of terms; track t.id) {
        <article>
          <div>
            <h3>{{ t.meaning }}</h3>
            <p><b>Synonyms:</b> {{ t.synonym.join(', ') || '—' }}</p>
            <p><b>Examples:</b> {{ t.examples.join(' · ') || '—' }}</p>
            <small>{{ languageName(t.languageId) }}</small>
          </div>
          <div>
            <button class="light" (click)="open(t)">Edit</button
            ><button class="danger" (click)="remove(t)">Delete</button>
          </div>
        </article>
      }
      @if (!terms.length) {
        <p class="empty">No terms for this language yet.</p>
      }
    }
    @if (dialog) {
      <div class="backdrop">
        <section class="dialog">
          <h2>{{ editing ? 'Edit term' : 'New term' }}</h2>
          <label
            >Language<select [(ngModel)]="form.languageId">
              @for (l of languages; track l.id) {
                <option [value]="l.id">{{ l.name }}</option>
              }
            </select></label
          ><label>Meaning / headword<input [(ngModel)]="form.meaning" /></label
          ><label>Synonyms (comma-separated)<input [(ngModel)]="synonyms" /></label
          ><label
            >Examples (one per line)<textarea [(ngModel)]="examples" rows="3"></textarea>
          </label>
          <footer>
            <button class="light" (click)="dialog = false">Cancel</button
            ><button
              [disabled]="saving || !form.languageId || !form.meaning.trim()"
              (click)="save()"
            >
              Save
            </button>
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
        max-width: 980px;
        margin: auto;
      }
      header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin: 12px 0 20px;
      }
      h1 {
        font-size: 2.4rem;
        letter-spacing: -0.06em;
        margin: 0;
      }
      header p,
      .empty {
        color: #858197;
        font-size: 0.8rem;
      }
      button {
        border: 0;
        border-radius: 9px;
        padding: 9px 13px;
        background: #725bd5;
        color: white;
        font-weight: 700;
        cursor: pointer;
      }
      .filter {
        display: grid;
        gap: 6px;
        max-width: 360px;
        margin-bottom: 15px;
        font-size: 0.75rem;
      }
      .filter select {
        padding: 10px;
        border: 1px solid #e6e3ef;
        border-radius: 8px;
      }
      article {
        display: flex;
        justify-content: space-between;
        gap: 15px;
        padding: 15px;
        margin-bottom: 8px;
        border: 1px solid #e9e7f0;
        border-radius: 12px;
        background: white;
      }
      h3 {
        margin: 0 0 7px;
        font-size: 0.9rem;
      }
      article p {
        margin: 4px 0;
        color: #6d687e;
        font-size: 0.75rem;
      }
      small {
        color: #8a8499;
      }
      .light {
        background: white;
        border: 1px solid #e6e3ef;
        color: #625f75;
        margin-right: 5px;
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
        width: min(450px, calc(100% - 32px));
        padding: 22px;
        border-radius: 16px;
        background: white;
      }
      .dialog label {
        display: grid;
        gap: 6px;
        margin: 12px 0;
        font-size: 0.74rem;
      }
      .dialog input,
      .dialog select,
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
        margin-top: 18px;
      }
      .error {
        color: #b24b60;
      }
    `,
  ],
})
export class AdminLanguageTerms implements OnInit {
  private api = inject(LanguageTermsApi);
  languages: LanguageOption[] = [];
  terms: LanguageTerm[] = [];
  languageId = '';
  loading = false;
  saving = false;
  dialog = false;
  error = '';
  editing: LanguageTerm | null = null;
  synonyms = '';
  examples = '';
  form = { languageId: '', meaning: '' };
  ngOnInit() {
    this.api.languages().subscribe({
      next: (v) => {
        this.languages = v;
        if (v.length) {
          this.languageId = v[0].id;
          this.load();
        }
      },
      error: () => (this.error = 'Could not load languages.'),
    });
  }
  load() {
    this.loading = true;
    this.api.list(this.languageId).subscribe({
      next: (v) => {
        this.terms = v;
        this.loading = false;
      },
      error: () => {
        this.error = 'Could not load terms.';
        this.loading = false;
      },
    });
  }
  languageName(id: string) {
    return this.languages.find((l) => l.id === id)?.name ?? id;
  }
  open(t?: LanguageTerm) {
    this.editing = t ?? null;
    this.form = {
      languageId: t?.languageId ?? (this.languageId || this.languages[0]?.id || ''),
      meaning: t?.meaning ?? '',
    };
    this.synonyms = t?.synonym.join(', ') ?? '';
    this.examples = t?.examples.join('\n') ?? '';
    this.dialog = true;
  }
  save() {
    this.saving = true;
    const v = {
      ...this.form,
      synonym: this.synonyms
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
      examples: this.examples
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean),
    };
    const call = this.editing ? this.api.update(this.editing.id, v) : this.api.create(v);
    call.subscribe({
      next: () => {
        this.dialog = false;
        this.saving = false;
        this.load();
      },
      error: () => {
        this.error = 'Could not save term.';
        this.saving = false;
      },
    });
  }
  remove(t: LanguageTerm) {
    if (confirm('Delete this term?'))
      this.api
        .delete(t.id)
        .subscribe({
          next: () => this.load(),
          error: () => (this.error = 'Could not delete term.'),
        });
  }
}
