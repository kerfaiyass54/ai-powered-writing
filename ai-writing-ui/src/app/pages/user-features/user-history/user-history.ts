import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  EmotionAnalysisResult,
  GrammarCorrections,
  UserDraft,
  UserPage,
  UserText,
  UserWritingApi,
} from '../../../core/services/user-writing.api';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page">
      <p class="eyebrow"><span></span> YOUR PERSONAL LIBRARY</p>
      <h1>My documents</h1>
      <p class="lead">Your saved texts and drafts, together in one place.</p>
      <section class="filter">
        <label>Creator ID<input [(ngModel)]="creatorId" placeholder="Enter your user ID" /></label
        ><button class="primary" type="button" (click)="page = 1; load()">Load my documents</button>
      </section>
      @if (error) {
        <p class="error" role="alert">{{ error }}</p>
      }
      <nav class="tabs">
        <button [class.active]="tab === 'texts'" (click)="tab = 'texts'; page = 1; load()">
          Saved texts <span>{{ textTotal }}</span></button
        ><button [class.active]="tab === 'drafts'" (click)="tab = 'drafts'; page = 1; load()">
          Drafts <span>{{ draftTotal }}</span>
        </button>
      </nav>
      <section class="library">
        @if (!creatorId.trim()) {
          <div class="empty">
            <h2>Enter your creator ID</h2>
            <p>Your documents are scoped to your account ID.</p>
          </div>
        } @else if (loading) {
          <div class="empty">Loading your documents…</div>
        } @else if (tab === 'texts' && !texts.length) {
          <div class="empty">
            <h2>No saved texts yet</h2>
            <p>When you save a text directly, it will appear here.</p>
          </div>
        } @else if (tab === 'drafts' && !drafts.length) {
          <div class="empty">
            <h2>No drafts yet</h2>
            <p>Drafts saved from the writing studio will appear here.</p>
          </div>
        } @else if (tab === 'texts') {
          @for (text of texts; track text.id) {
            <article class="item">
              <strong>{{ text.title }}</strong>
              <p>{{ text.description || text.content.slice(0, 130) }}</p>
              <small>{{ text.date | date: 'medium' }} · {{ text.id }}</small
              ><label class="corrected-label"
                >Language ID for language-aware checks<input
                  [(ngModel)]="correctionLanguageId"
                  placeholder="Optional language ID"
              /></label>
              <div class="workflow-actions">
                <button
                  class="analyze secondary-action"
                  type="button"
                  [disabled]="correctionBusyId === text.id"
                  (click)="requestGrammar(text)"
                >
                  Check grammar</button
                ><button
                  class="analyze secondary-action"
                  type="button"
                  [disabled]="correctionBusyId === text.id"
                  (click)="loadGrammar(text)"
                >
                  Load corrections
                </button>
              </div>
              @if (correctionMessages[text.id]) {
                <p class="workflow-message">{{ correctionMessages[text.id] }}</p>
              }
              @if (correctionResults[text.id]; as correctionData) {
                @if (correctionData.results[0]; as latest) {
                  <div class="correction-result">
                    <strong
                      >Detected mistakes:
                      {{ latest.all_mistake_count ?? latest.mistake_count }}</strong
                    >
                    @for (mistake of latest.all_mistakes ?? latest.mistakes; track mistake.start) {
                      <p>
                        <del>{{ mistake.original }}</del> → <b>{{ mistake.suggestion }}</b><small>{{
                          mistake.explanation
                        }}</small>
                      </p>
                    }
                    @if ((latest.all_mistakes ?? latest.mistakes).length) {
                      <button
                        class="analyze"
                        type="button"
                        (click)="applyCorrections(text, latest.all_mistakes ?? latest.mistakes)"
                      >
                        Apply suggestions to corrected text
                      </button>
                    } @else {
                      <p>No clear grammar mistakes were detected.</p>
                    }
                  </div>
                }
              }
              <label class="corrected-label"
                >Approved corrected text
                <span
                  >Apply suggestions above or edit this version before analysis. Leave empty to
                  analyze the saved original.</span
                ><textarea
                  [(ngModel)]="correctedVersions[text.id]"
                  rows="3"
                  placeholder="Approved corrected text…"
                ></textarea></label
              ><button
                class="analyze"
                type="button"
                [disabled]="analyzingTextId === text.id"
                (click)="analyzeEmotions(text)"
              >
                {{ analyzingTextId === text.id ? 'Analyzing…' : 'Analyze emotions' }}
              </button>
              @if (emotionResults[text.id]; as result) {
                <div class="emotion-result">
                  <strong>Possible expressed emotions</strong>
                  <p>
                    @for (item of result.predictions; track item.emotion) {
                      <span class="emotion-chip"
                        >{{ item.emotion }} · {{ item.score | percent: '1.0-0' }}</span
                      >
                    }
                  </p>
                  <p>{{ result.agentConclusion }}</p>
                  <small
                    >{{ result.agentUsed ? 'AI-assisted explanation' : 'Model-only explanation' }} ·
                    {{
                      result.usedCorrectedContent
                        ? 'Analyzed approved corrected text'
                        : 'Analyzed original text'
                    }}</small
                  >
                </div>
              }
            </article>
          }
        } @else {
          @for (draft of drafts; track draft.id) {
            <article class="item">
              <strong>Draft · {{ draft.date | date: 'mediumDate' }}</strong>
              <p>{{ draft.content.slice(0, 180) }}</p>
              <small>{{ draft.date | date: 'medium' }} · {{ draft.id }}</small>
            </article>
          }
        }
        @if (creatorId.trim() && (tab === 'texts' ? textPages : draftPages) > 0) {
          <footer class="pagination">
            <span>Page {{ page }} of {{ tab === 'texts' ? textPages : draftPages }}</span>
            <div>
              <button [disabled]="page === 1" (click)="previousPage()">Previous</button
              ><button
                [disabled]="page >= (tab === 'texts' ? textPages : draftPages)"
                (click)="nextPage()"
              >
                Next
              </button>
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
        align-items: center;
        gap: 8px;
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
      h1 {
        margin: 14px 0 6px;
        font-size: clamp(2rem, 4vw, 3rem);
        letter-spacing: -0.07em;
      }
      .lead {
        margin: 0 0 22px;
        color: #858196;
        font-size: 0.82rem;
      }
      .filter {
        display: flex;
        align-items: end;
        gap: 10px;
        margin-bottom: 18px;
        padding: 16px;
        border: 1px solid #e9e7f0;
        border-radius: 14px;
        background: #fff;
      }
      .filter label {
        display: grid;
        flex: 1;
        gap: 6px;
        color: #625f75;
        font-size: 0.68rem;
        font-weight: 750;
      }
      .filter input {
        height: 39px;
        padding: 0 11px;
        border: 1px solid #e5e2ed;
        border-radius: 9px;
        font: inherit;
        font-size: 0.74rem;
      }
      .primary {
        height: 39px;
        padding: 0 14px;
        border: 0;
        border-radius: 9px;
        color: white;
        background: linear-gradient(135deg, #8972ed, #644bd2);
        font: inherit;
        font-size: 0.7rem;
        font-weight: 750;
        cursor: pointer;
      }
      .tabs {
        display: flex;
        gap: 6px;
        margin-bottom: 10px;
      }
      .tabs button {
        padding: 10px 13px;
        border: 1px solid transparent;
        border-radius: 10px;
        color: #807c91;
        background: transparent;
        font: inherit;
        font-size: 0.72rem;
        font-weight: 750;
        cursor: pointer;
      }
      .tabs button.active {
        border-color: #e8e2ff;
        color: #634dce;
        background: #f3f0ff;
      }
      .tabs span {
        margin-left: 5px;
        padding: 2px 6px;
        border-radius: 99px;
        background: #fff;
        font-size: 0.6rem;
      }
      .library {
        overflow: hidden;
        border: 1px solid #e9e7f0;
        border-radius: 16px;
        background: #fff;
        box-shadow: 0 12px 32px #29234d08;
      }
      .item {
        padding: 16px 19px;
        border-top: 1px solid #f0eef5;
      }
      .item:first-child {
        border-top: 0;
      }
      .item strong {
        color: #302d44;
        font-size: 0.82rem;
      }
      .item p {
        margin: 5px 0;
        color: #858196;
        font-size: 0.72rem;
        line-height: 1.5;
      }
      .item small {
        color: #aaa5b7;
        font-size: 0.61rem;
      }
      .workflow-actions {
        display: flex;
        gap: 7px;
        flex-wrap: wrap;
        margin-top: 12px;
      }
      .secondary-action {
        color: #705bd0 !important;
        background: #f3f0ff !important;
      }
      .workflow-message {
        font-size: 0.65rem;
        color: #705bd0;
      }
      .correction-result {
        margin-top: 10px;
        padding: 12px;
        border: 1px solid #e8e2ff;
        border-radius: 10px;
        background: #faf9ff;
      }
      .correction-result > strong {
        font-size: 0.72rem;
      }
      .correction-result p {
        display: grid;
        gap: 4px;
        margin: 8px 0;
        color: #625f75;
        font-size: 0.68rem;
      }
      .correction-result del {
        color: #b94f62;
      }
      .correction-result small {
        color: #8b879a;
        font-size: 0.61rem;
      }
      .corrected-label {
        display: grid;
        gap: 6px;
        margin-top: 12px;
        color: #625f75;
        font-size: 0.68rem;
        font-weight: 700;
      }
      .corrected-label span {
        color: #aaa5b7;
        font-size: 0.6rem;
        font-weight: 400;
      }
      .corrected-label textarea {
        width: 100%;
        box-sizing: border-box;
        padding: 9px 10px;
        border: 1px solid #e5e2ed;
        border-radius: 9px;
        font: inherit;
        font-size: 0.7rem;
        line-height: 1.5;
        resize: vertical;
      }
      .analyze {
        margin-top: 8px;
        padding: 8px 11px;
        border: 0;
        border-radius: 8px;
        color: white;
        background: #705bd0;
        font: inherit;
        font-size: 0.67rem;
        font-weight: 750;
        cursor: pointer;
      }
      .analyze:disabled {
        opacity: 0.5;
      }
      .emotion-result {
        margin-top: 12px;
        padding: 12px;
        border: 1px solid #e8e2ff;
        border-radius: 10px;
        background: #faf9ff;
      }
      .emotion-result > strong {
        font-size: 0.72rem;
      }
      .emotion-result p {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin: 8px 0;
        color: #625f75;
        font-size: 0.7rem;
      }
      .emotion-chip {
        padding: 4px 7px;
        border-radius: 99px;
        background: #eeeaff;
        color: #614bc7;
        font-size: 0.62rem;
      }
      .emotion-result small {
        color: #8b879a;
        font-size: 0.6rem;
      }
      .empty {
        display: grid;
        place-items: center;
        min-height: 180px;
        padding: 22px;
        text-align: center;
        color: #8b879a;
        font-size: 0.75rem;
      }
      .empty h2 {
        margin: 0 0 5px;
        color: #343148;
        font-size: 0.96rem;
      }
      .empty p {
        margin: 0;
      }
      .pagination {
        display: flex;
        justify-content: space-between;
        padding: 13px 17px;
        border-top: 1px solid #f0eef5;
        color: #8b879a;
        font-size: 0.68rem;
      }
      .pagination div {
        display: flex;
        gap: 7px;
      }
      .pagination button {
        padding: 7px 10px;
        border: 1px solid #e6e3ef;
        border-radius: 8px;
        background: white;
        font: inherit;
        cursor: pointer;
      }
      .pagination button:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
      .error {
        color: #b94f62;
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
      @media (max-width: 580px) {
        .filter {
          align-items: stretch;
          flex-direction: column;
        }
        .filter button {
          width: 100%;
        }
        .tabs button {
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
export class UserHistory {
  private readonly api = inject(UserWritingApi);
  creatorId = '';
  tab: 'texts' | 'drafts' = 'texts';
  page = 1;
  size = 10;
  texts: UserText[] = [];
  drafts: UserDraft[] = [];
  textTotal = 0;
  draftTotal = 0;
  textPages = 0;
  draftPages = 0;
  loading = false;
  error = '';
  correctedVersions: Record<string, string> = {};
  emotionResults: Record<string, EmotionAnalysisResult> = {};
  analyzingTextId = '';
  correctionResults: Record<string, GrammarCorrections> = {};
  correctionMessages: Record<string, string> = {};
  correctionBusyId = '';
  correctionLanguageId = '';

  requestGrammar(text: UserText): void {
    this.correctionBusyId = text.id;
    this.correctionMessages[text.id] = 'Sending grammar check request…';
    this.api.requestCorrections(text.id, this.correctionLanguageId).subscribe({
      next: () => {
        this.correctionBusyId = '';
        this.correctionMessages[text.id] =
          'Grammar check queued. Select “Load corrections” in a moment to review the suggestions.';
      },
      error: (e) => {
        this.correctionBusyId = '';
        this.correctionMessages[text.id] =
          e?.error?.detail ?? 'Could not request grammar corrections.';
      },
    });
  }

  loadGrammar(text: UserText): void {
    this.correctionBusyId = text.id;
    this.api.getCorrections(text.id).subscribe({
      next: (r) => {
        this.correctionResults[text.id] = r;
        this.correctionBusyId = '';
        this.correctionMessages[text.id] = 'Review the suggestions before applying them.';
      },
      error: (e) => {
        this.correctionBusyId = '';
        this.correctionMessages[text.id] = e?.error?.detail ?? 'Corrections are not ready yet.';
      },
    });
  }

  applyCorrections(
    text: UserText,
    mistakes: Array<{ start: number; end: number; suggestion: string }>,
  ): void {
    let corrected = text.content;
    for (const mistake of [...mistakes].sort((a, b) => b.start - a.start)) {
      corrected =
        corrected.slice(0, mistake.start) + mistake.suggestion + corrected.slice(mistake.end);
    }
    this.correctedVersions[text.id] = corrected;
    this.correctionMessages[text.id] =
      'Suggestions applied to the editable corrected-text field. Review it before running emotion analysis.';
  }

  analyzeEmotions(text: UserText): void {
    this.analyzingTextId = text.id;
    this.error = '';
    this.api.analyzeTextEmotions(text.id, this.correctedVersions[text.id] ?? '').subscribe({
      next: (result) => {
        this.emotionResults[text.id] = result;
        this.analyzingTextId = '';
      },
      error: (e) => {
        this.error =
          e?.error?.detail ?? 'Emotion analysis failed. Check that an active model is available.';
        this.analyzingTextId = '';
      },
    });
  }

  previousPage(): void {
    if (this.page > 1) {
      this.page--;
      this.load();
    }
  }
  nextPage(): void {
    const maxPages = this.tab === 'texts' ? this.textPages : this.draftPages;
    if (this.page < maxPages) {
      this.page++;
      this.load();
    }
  }

  load(): void {
    if (!this.creatorId.trim()) return;
    this.loading = true;
    this.error = '';
    const request =
      this.tab === 'texts'
        ? this.api.listTexts(this.creatorId.trim(), this.page, this.size)
        : this.api.listDrafts(this.creatorId.trim(), this.page, this.size);
    request.subscribe({
      next: (result: UserPage<UserText> | UserPage<UserDraft>) => {
        if (this.tab === 'texts') {
          const value = result as UserPage<UserText>;
          this.texts = value.items;
          this.textTotal = value.total;
          this.textPages = value.pages;
        } else {
          const value = result as UserPage<UserDraft>;
          this.drafts = value.items;
          this.draftTotal = value.total;
          this.draftPages = value.pages;
        }
        this.loading = false;
      },
      error: () => {
        this.error = 'Could not load your documents. Check the creator ID and service connection.';
        this.loading = false;
      },
    });
  }
}
