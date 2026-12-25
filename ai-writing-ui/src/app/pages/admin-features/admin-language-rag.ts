import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ExtractedLanguageTerms,
  LanguageChoice,
  LanguageRagApi,
} from '../../core/services/language-rag.api';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: ` <section class="page">
    <p class="eyebrow">KNOWLEDGE BASE · RAG</p>
    <h1>Language knowledge</h1>
    <p class="lead">
      Add reference material, retrieve it by language and propose terminology for administrator
      review.
    </p>
    @if (error) {
      <p class="error" role="alert">{{ error }}</p>
    }
    <section class="panel">
      <h2>Ingest a reference document</h2>
      <label
        >Language<select [(ngModel)]="languageId">
          @for (l of languages; track l.id) {
            <option [value]="l.id">{{ l.name }} · {{ l.country }}</option>
          }
        </select></label
      ><label>Document title<input [(ngModel)]="title" placeholder="Reference title" /></label
      ><label>Source URL or reference (optional)<input [(ngModel)]="source" /></label
      ><label
        >Document text<textarea
          [(ngModel)]="text"
          rows="9"
          placeholder="Paste reference content…"
        ></textarea></label
      ><button
        [disabled]="busy || !languageId || !title.trim() || text.trim().length < 20"
        (click)="ingest()"
      >
        {{ busy ? 'Indexing…' : 'Index document' }}
      </button>
    </section>
    @if (documentId) {
      <section class="panel">
        <h2>Document indexed</h2>
        <p>{{ documentId }} · {{ chunks }} chunks</p>
        <button [disabled]="extracting" (click)="extract()">
          {{ extracting ? 'Extracting…' : 'Extract and save terms' }}
        </button>
      </section>
    }
    @if (result) {
      <section class="panel">
        <h2>Saved terminology · {{ result.saved }}</h2>
        <p>Review extracted entries in the Language terms admin page.</p>
        @for (term of result.terms; track term.id) {
          <article>
            <b>{{ term.meaning }}</b>
            <p>{{ term.synonym.join(', ') }}</p>
          </article>
        }
      </section>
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
      .lead {
        color: #858197;
        font-size: 0.8rem;
        margin-bottom: 20px;
      }
      .panel {
        padding: 20px;
        margin: 12px 0;
        border: 1px solid #e9e7f0;
        border-radius: 15px;
        background: white;
      }
      .panel h2 {
        font-size: 1.05rem;
      }
      .panel label {
        display: grid;
        gap: 6px;
        margin: 12px 0;
        font-size: 0.74rem;
      }
      .panel input,
      .panel select,
      .panel textarea {
        padding: 11px;
        border: 1px solid #e5e2ed;
        border-radius: 9px;
        font: inherit;
      }
      .panel button {
        padding: 10px 15px;
        border: 0;
        border-radius: 9px;
        color: white;
        background: #7058d2;
        font-weight: 750;
      }
      .panel article {
        padding: 10px 0;
        border-top: 1px solid #eee;
        font-size: 0.8rem;
      }
      .panel article p {
        color: #777;
      }
      .error {
        color: #b24b60;
      }
    `,
  ],
})
export class AdminLanguageRag implements OnInit {
  private api = inject(LanguageRagApi);
  languages: LanguageChoice[] = [];
  languageId = '';
  title = '';
  source = '';
  text = '';
  busy = false;
  extracting = false;
  error = '';
  documentId = '';
  chunks = 0;
  result: ExtractedLanguageTerms | null = null;
  ngOnInit() {
    this.api.languages().subscribe({
      next: (v) => {
        this.languages = v;
        this.languageId = v[0]?.id ?? '';
      },
      error: () => (this.error = 'Could not load languages.'),
    });
  }
  ingest() {
    this.busy = true;
    this.error = '';
    this.result = null;
    this.api
      .ingest({
        languageId: this.languageId,
        title: this.title,
        source: this.source || null,
        text: this.text,
      })
      .subscribe({
        next: (v) => {
          this.documentId = v.id;
          this.chunks = v.chunks;
          this.busy = false;
        },
        error: () => {
          this.error = 'Could not index document.';
          this.busy = false;
        },
      });
  }
  extract() {
    this.extracting = true;
    this.error = '';
    this.api.extract(this.documentId, this.languageId).subscribe({
      next: (v) => {
        this.result = v;
        this.extracting = false;
      },
      error: () => {
        this.error = 'Term extraction failed. Check the agent configuration and Java term API.';
        this.extracting = false;
      },
    });
  }
}
