import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  TranslationApi,
  TranslationLanguage,
  TranslationResult,
} from '../../../core/services/translation.api';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: ` <section class="page">
    <p class="eyebrow">LANGUAGE WORKSPACE</p>
    <h1>Translate text</h1>
    <p class="lead">
      Translations use the terminology library and relevant reference documents when available.
    </p>
    @if (error) {
      <p class="error" role="alert">{{ error }}</p>
    }
    <section class="panel">
      <label
        >User ID for saving this translation<input
          [(ngModel)]="userId"
          placeholder="Optional account ID"
      /></label>
      <div class="grid">
        <label
          >From<select [(ngModel)]="sourceLanguageId">
            @for (l of languages; track l.id) {
              <option [value]="l.id">{{ l.name }}</option>
            }
          </select></label
        ><label
          >To<select [(ngModel)]="targetLanguageId">
            @for (l of languages; track l.id) {
              <option [value]="l.id">{{ l.name }}</option>
            }
          </select></label
        ><label
          >Tone<select [(ngModel)]="tone">
            <option>natural</option>
            <option>formal</option>
            <option>informal</option>
            <option>professional</option>
          </select></label
        >
      </div>
      <label
        >Text to translate<textarea
          [(ngModel)]="text"
          rows="8"
          placeholder="Enter your text…"
        ></textarea></label
      ><button
        [disabled]="
          busy ||
          !text.trim() ||
          !sourceLanguageId ||
          !targetLanguageId ||
          sourceLanguageId === targetLanguageId
        "
        (click)="run()"
      >
        {{ busy ? 'Translating…' : 'Translate →' }}
      </button>
      @if (result) {
        <section class="result">
          <h2>Translation</h2>
          <p class="translated">{{ result.translatedText }}</p>
          <div class="meta">
            Used {{ result.termsUsed }} terminology entries and
            {{ result.referencesUsed }} reference passages.
          </div>
          @if (result.notes.length) {
            <h3>Notes</h3>
            <ul>
              @for (n of result.notes; track n) {
                <li>{{ n }}</li>
              }
            </ul>
          }
        </section>
      }
    </section>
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
        font-size: 2.6rem;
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
        padding: 22px;
        border: 1px solid #e9e7f0;
        border-radius: 16px;
        background: white;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 12px;
      }
      .panel label {
        display: grid;
        gap: 7px;
        margin: 12px 0;
        font-size: 0.74rem;
        color: #615d73;
      }
      .panel select,
      .panel textarea {
        width: 100%;
        padding: 11px;
        border: 1px solid #e5e2ed;
        border-radius: 9px;
        font: inherit;
      }
      .panel button {
        padding: 11px 16px;
        border: 0;
        border-radius: 9px;
        color: white;
        background: #7058d2;
        font-weight: 750;
      }
      .result {
        margin-top: 22px;
        padding-top: 18px;
        border-top: 1px solid #eee;
      }
      .result h2 {
        font-size: 1.2rem;
      }
      .translated {
        white-space: pre-wrap;
        padding: 15px;
        border-radius: 10px;
        background: #f8f7fc;
        line-height: 1.7;
      }
      .meta {
        color: #858197;
        font-size: 0.7rem;
      }
      .error {
        color: #b24b60;
      }
      @media (max-width: 650px) {
        .grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class UserTranslate implements OnInit {
  private api = inject(TranslationApi);
  languages: TranslationLanguage[] = [];
  userId = '';
  sourceLanguageId = '';
  targetLanguageId = '';
  text = '';
  tone = 'natural';
  busy = false;
  error = '';
  result: TranslationResult | null = null;
  ngOnInit() {
    this.api.languages().subscribe({
      next: (v) => {
        this.languages = v;
        this.sourceLanguageId = v[0]?.id ?? '';
        this.targetLanguageId = v[1]?.id ?? '';
      },
      error: () => (this.error = 'Could not load languages.'),
    });
  }
  run() {
    this.busy = true;
    this.error = '';
    this.result = null;
    this.api
      .translate({
        text: this.text,
        sourceLanguageId: this.sourceLanguageId,
        targetLanguageId: this.targetLanguageId,
        tone: this.tone,
        userId: this.userId,
      })
      .subscribe({
        next: (v) => {
          this.result = v;
          this.busy = false;
        },
        error: () => {
          this.error = 'Translation failed. Check that the language agent is configured.';
          this.busy = false;
        },
      });
  }
}
