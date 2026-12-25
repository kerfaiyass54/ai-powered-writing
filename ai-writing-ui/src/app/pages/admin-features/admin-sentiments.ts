import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { Sentiment, SentimentSuggestion, SentimentsApi } from '../../core/services/sentiments.api';
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page">
      <div class="eyebrow">TEXT INTELLIGENCE · TAXONOMY</div>
      <header>
        <div>
          <h1>Sentiment library</h1>
          <p>
            Manage the labels used by text predictions, or propose new labels from source documents
            with agentic retrieval.
          </p>
        </div>
        <button class="primary" (click)="openCreate()">＋ Add sentiment</button>
      </header>
      <section class="panel">
        <div class="toolbar">
          <input
            [(ngModel)]="query"
            (keyup.enter)="page = 1; load()"
            placeholder="Search sentiments…"
          /><button class="secondary" (click)="page = 1; load()">Search</button>
        </div>
        @if (error) {
          <p class="error" role="alert">{{ error }}</p>
        }
        @if (loading) {
          <p class="empty">Loading sentiments…</p>
        } @else if (!items.length) {
          <p class="empty">No sentiments found. Add one or use document analysis below.</p>
        } @else {
          <div class="rows">
            @for (item of items; track item.id) {
              <article class="row">
                <div>
                  <h3>{{ item.name }}</h3>
                  <p>{{ item.description }}</p>
                </div>
                <div class="actions">
                  <button class="secondary" (click)="openEdit(item)">Edit</button
                  ><button class="danger" (click)="remove(item)">Delete</button>
                </div>
              </article>
            }
          </div>
          <footer>
            <span>{{ total }} sentiments · page {{ page }} of {{ pages }}</span>
            <div>
              <button class="secondary" [disabled]="page <= 1" (click)="page = page - 1; load()">
                Previous</button
              ><button
                class="secondary"
                [disabled]="page >= pages"
                (click)="page = page + 1; load()"
              >
                Next
              </button>
            </div>
          </footer>
        }
      </section>
      <section class="panel rag">
        <div class="eyebrow">AGENTIC RAG · HUMAN REVIEW</div>
        <h2>Discover sentiments from a document</h2>
        <p class="hint">
          The agent plans sentiment-focused searches, retrieves relevant passages, ranks evidence
          and proposes labels. Nothing is saved until you approve it.
        </p>
        <div class="upload">
          <input type="file" accept=".txt,.md,.csv" (change)="choose($event)" /><span>{{
            file?.name || 'Choose TXT, MD or CSV document (max 1 MB)'
          }}</span>
        </div>
        <label
          >Or paste a writing example<textarea
            [(ngModel)]="example"
            rows="4"
            placeholder="Paste a paragraph or sample text to analyze…"
          ></textarea></label
        ><label
          >Analysis guidance (optional)<textarea
            [(ngModel)]="guidance"
            rows="2"
            placeholder="e.g. identify nuanced customer-feedback sentiments"
          ></textarea></label
        ><button
          class="primary"
          [disabled]="(!file && !example.trim()) || analyzing"
          (click)="analyze()"
        >
          {{ analyzing ? 'Analyzing…' : 'Analyze document →' }}
        </button>
        @if (suggestions.length) {
          <h3 class="suggest-title">Proposed sentiments · {{ retrieved }} retrieved passages</h3>
          @for (s of suggestions; track s.name) {
            <article class="proposal">
              <div>
                <h3>
                  {{ s.name }}
                  @if (s.alreadyExists) {
                    <small>Already exists</small>
                  }
                </h3>
                <p>{{ s.description }}</p>
                @if (s.evidence) {
                  <blockquote>{{ s.evidence }}</blockquote>
                }
              </div>
              <button
                class="secondary"
                [disabled]="s.alreadyExists || saving === s.name"
                (click)="approve(s)"
              >
                {{ s.alreadyExists ? 'Exists' : saving === s.name ? 'Saving…' : 'Add to library' }}
              </button>
            </article>
          }
        }
      </section>
    </section>
    @if (dialog) {
      <div class="backdrop">
        <section class="dialog">
          <h2>{{ editing ? 'Edit sentiment' : 'New sentiment' }}</h2>
          <label>Name<input [(ngModel)]="form.name" maxlength="100" /></label
          ><label
            >Description<textarea
              [(ngModel)]="form.description"
              rows="4"
              maxlength="2000"
            ></textarea>
          </label>
          @if (error) {
            <p class="error">{{ error }}</p>
          }
          <footer>
            <button class="secondary" (click)="dialog = false">Cancel</button
            ><button
              class="primary"
              [disabled]="saving !== '' || !form.name.trim() || !form.description.trim()"
              (click)="save()"
            >
              Save
            </button>
          </footer>
        </section>
      </div>
    }
  `,
  styles: [
    `
      :host {
        display: block;
        color: #29263e;
      }
      .page {
        animation: enter 0.3s ease;
      }
      header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 20px;
        margin: 12px 0 25px;
      }
      h1 {
        font-size: clamp(2rem, 4vw, 3rem);
        letter-spacing: -0.07em;
        margin: 0;
      }
      header p,
      .hint {
        color: #858197;
        font-size: 0.78rem;
        line-height: 1.6;
      }
      .eyebrow {
        color: #7964d7;
        font-size: 0.61rem;
        font-weight: 850;
        letter-spacing: 0.14em;
      }
      .panel {
        padding: 21px;
        margin-bottom: 16px;
        border: 1px solid #e9e7f0;
        border-radius: 17px;
        background: #fff;
        box-shadow: 0 12px 32px #29234d08;
      }
      .toolbar {
        display: flex;
        gap: 9px;
        margin-bottom: 10px;
      }
      .toolbar input,
      .dialog input,
      .dialog textarea,
      .rag textarea {
        flex: 1;
        min-width: 0;
        padding: 11px;
        border: 1px solid #e6e3ef;
        border-radius: 9px;
        font: inherit;
        font-size: 0.76rem;
      }
      .primary,
      .secondary,
      .danger {
        padding: 10px 14px;
        border: 0;
        border-radius: 9px;
        font: inherit;
        font-size: 0.7rem;
        font-weight: 750;
        cursor: pointer;
      }
      .primary {
        color: white;
        background: linear-gradient(135deg, #8972ed, #644bd2);
      }
      .secondary {
        border: 1px solid #e6e3ef;
        color: #625f75;
        background: white;
      }
      .danger {
        color: #b94f62;
        background: #fff0f3;
      }
      .row,
      .proposal {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 18px;
        padding: 15px 2px;
        border-top: 1px solid #f0eef5;
      }
      .row h3,
      .proposal h3 {
        margin: 0;
        font-size: 0.83rem;
      }
      .row p,
      .proposal p {
        margin: 5px 0 0;
        color: #858197;
        font-size: 0.72rem;
        line-height: 1.5;
      }
      .actions {
        display: flex;
        gap: 7px;
        flex: none;
      }
      .empty {
        padding: 25px;
        text-align: center;
        color: #8b879a;
        font-size: 0.75rem;
      }
      footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding-top: 14px;
        border-top: 1px solid #f0eef5;
        color: #8b879a;
        font-size: 0.68rem;
      }
      footer div {
        display: flex;
        gap: 7px;
      }
      .rag h2 {
        margin: 8px 0;
        font-size: 1.15rem;
      }
      .upload {
        display: flex;
        gap: 12px;
        align-items: center;
        padding: 13px;
        border: 1px dashed #c9c1e8;
        border-radius: 10px;
        color: #77738b;
        font-size: 0.72rem;
      }
      .rag > label {
        display: grid;
        gap: 7px;
        margin: 13px 0;
        color: #666178;
        font-size: 0.7rem;
      }
      .rag > .primary {
        margin-top: 12px;
      }
      .suggest-title {
        margin: 22px 0 6px;
        font-size: 0.83rem;
      }
      .proposal {
        align-items: flex-start;
      }
      .proposal small {
        margin-left: 8px;
        padding: 4px 7px;
        border-radius: 20px;
        color: #168268;
        background: #e8f8f2;
        font-size: 0.58rem;
      }
      .proposal button {
        flex: none;
      }
      .proposal blockquote {
        margin: 8px 0 0;
        padding-left: 10px;
        border-left: 2px solid #b4a5ed;
        color: #77738b;
        font-size: 0.67rem;
      }
      .backdrop {
        position: fixed;
        inset: 0;
        z-index: 20;
        display: grid;
        place-items: center;
        padding: 20px;
        background: #17142b80;
      }
      .dialog {
        width: min(100%, 480px);
        padding: 22px;
        border-radius: 17px;
        background: white;
      }
      .dialog h2 {
        margin-top: 0;
      }
      .dialog label {
        display: grid;
        gap: 6px;
        margin: 12px 0;
        color: #666178;
        font-size: 0.72rem;
      }
      .error {
        color: #b94f62;
        font-size: 0.72rem;
      }
      .dialog footer {
        margin-top: 15px;
      }
      @keyframes enter {
        from {
          opacity: 0;
          transform: translateY(8px);
        }
        to {
          opacity: 1;
          transform: none;
        }
      }
      @media (max-width: 600px) {
        header,
        .row,
        .proposal {
          align-items: flex-start;
          flex-direction: column;
        }
        .actions {
          width: 100%;
        }
        .actions button {
          flex: 1;
        }
      }
    `,
  ],
})
export class AdminSentiments implements OnInit {
  private api = inject(SentimentsApi);
  items: Sentiment[] = [];
  suggestions: SentimentSuggestion[] = [];
  page = 1;
  pages = 0;
  total = 0;
  query = '';
  loading = false;
  analyzing = false;
  error = '';
  file: File | null = null;
  guidance = '';
  example = '';
  retrieved = 0;
  dialog = false;
  editing: Sentiment | null = null;
  form = { name: '', description: '' };
  saving = '';
  ngOnInit() {
    this.load();
  }
  load() {
    this.loading = true;
    this.error = '';
    this.api
      .list(this.page, 10, this.query)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (r) => {
          this.items = r.items;
          this.total = r.total;
          this.pages = r.pages;
        },
        error: () => (this.error = 'Could not load sentiments. Check Text Service.'),
      });
  }
  openCreate() {
    this.editing = null;
    this.form = { name: '', description: '' };
    this.dialog = true;
  }
  openEdit(item: Sentiment) {
    this.editing = item;
    this.form = { name: item.name, description: item.description };
    this.dialog = true;
  }
  save() {
    this.saving = 'form';
    const req = this.editing
      ? this.api.update(this.editing.id, this.form)
      : this.api.create(this.form);
    req.pipe(finalize(() => (this.saving = ''))).subscribe({
      next: () => {
        this.dialog = false;
        this.load();
      },
      error: (e) => (this.error = e.error?.detail || 'Could not save sentiment.'),
    });
  }
  remove(item: Sentiment) {
    if (!confirm('Delete sentiment “' + item.name + '”?')) return;
    this.api
      .delete(item.id)
      .subscribe({
        next: () => this.load(),
        error: (e) => (this.error = e.error?.detail || 'Could not delete sentiment.'),
      });
  }
  choose(e: Event) {
    this.file = (e.target as HTMLInputElement).files?.[0] ?? null;
    this.suggestions = [];
  }
  analyze() {
    if (!this.file && !this.example.trim()) return;
    this.analyzing = true;
    this.error = '';
    this.api
      .suggest(this.file, this.guidance, this.example)
      .pipe(finalize(() => (this.analyzing = false)))
      .subscribe({
        next: (r) => {
          this.suggestions = r.suggestions;
          this.retrieved = r.retrievedPassages;
        },
        error: (e) => (this.error = e.error?.detail || 'Document analysis failed.'),
      });
  }
  approve(s: SentimentSuggestion) {
    this.saving = s.name;
    this.api
      .create({ name: s.name, description: s.description })
      .pipe(finalize(() => (this.saving = '')))
      .subscribe({
        next: () => {
          s.alreadyExists = true;
          this.load();
        },
        error: (e) => (this.error = e.error?.detail || 'Could not add suggested sentiment.'),
      });
  }
}
