import { CommonModule } from '@angular/common';
import { Component, OnDestroy, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription, timer } from 'rxjs';
import { switchMap, takeWhile } from 'rxjs/operators';
import { GrammarRulesApi } from '../../core/services/grammar-rules.api';
import {
  GrammarRagApi,
  RagCandidate,
  RagJob,
  RagOptions,
} from '../../core/services/grammar-rag.api';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: ` <section class="page">
    <div class="eyebrow">KNOWLEDGE INGESTION · GRAMMAR INTELLIGENCE</div>
    <header>
      <div>
        <h1>Grammar RAG studio</h1>
        <p>
          Upload a reference document, inspect the retrieved evidence and curate proposed rules
          before they enter the library.
        </p>
      </div>
      <span class="pill">Human approval required</span>
    </header>
    <div class="layout">
      <section class="panel upload">
        <div class="step">
          <b>01</b>
          <div>
            <h2>Source document</h2>
            <p>Choose a grammar reference or teaching document.</p>
          </div>
        </div>
        <label class="drop" [class.has-file]="file"
          ><input
            type="file"
            accept=".txt,.md,.pdf,.docx,.pptx,.html,.htm,.csv"
            (change)="choose($event)"
          /><span class="file-icon">↥</span
          ><strong>{{ file?.name || 'Drop a document or browse' }}</strong
          ><small>PDF · DOCX · PPTX · HTML · CSV · TXT · MD · 20 MB max</small></label
        >
        <div class="settings">
          <h3>Retrieval configuration</h3>
          <label
            >Chunk size <input type="number" min="250" max="3000" [(ngModel)]="options.chunk_size"
          /></label>
          <label
            >Chunk overlap
            <input type="number" min="0" max="500" [(ngModel)]="options.chunk_overlap"
          /></label>
          <label
            >Retrieve top K <input type="number" min="1" max="50" [(ngModel)]="options.top_k"
          /></label>
          <label
            >Rerank candidates
            <input type="number" min="1" max="20" [(ngModel)]="options.rerank_top_n"
          /></label>
          <label class="check"
            ><input type="checkbox" [(ngModel)]="options.use_reranking" /> Enable second-stage
            reranking</label
          >
          <label
            >Retrieval mode
            <select [(ngModel)]="options.retrieval_mode">
              <option value="hybrid">Hybrid lexical (BM25)</option>
              <option value="keyword">Keyword</option>
            </select></label
          >
          <label
            >Document language
            <select [(ngModel)]="options.language">
              <option value="auto">Auto detect</option>
              <option value="en">English</option>
              <option value="de">German</option>
              <option value="fr">French</option>
              <option value="es">Spanish</option>
            </select></label
          >
        </div>
        @if (error) {
          <div class="error" role="alert">{{ error }}</div>
        }
        <button class="primary" [disabled]="!file || uploading || active" (click)="start()">
          {{ uploading ? 'Uploading…' : active ? 'Processing…' : 'Run RAG pipeline →' }}
        </button>
      </section>
      <section class="panel pipeline">
        <div class="step">
          <b>02</b>
          <div>
            <h2>Processing pipeline</h2>
            <p>Each stage reports its current state.</p>
          </div>
        </div>
        @if (!job) {
          <div class="idle">
            <span>◈</span>
            <h3>Ready for ingestion</h3>
            <p>
              An agent team plans searches, retrieves evidence, reranks passages, extracts rules and
              critiques every candidate.
            </p>
          </div>
        } @else {
          <div class="job-meta">
            <strong>{{ job.filename }}</strong
            ><span [class]="'status ' + job.status">{{ job.status.replace('_', ' ') }}</span>
          </div>
          <div class="progress"><span [style.width.%]="job.progress"></span></div>
          <div class="progress-meta">
            <b>{{ job.progress }}%</b><span>{{ job.current_step }}</span>
          </div>
          <ol class="steps">
            @for (stage of stages; track stage.key; let i = $index) {
              <li [class.done]="stageDone(i)" [class.current]="stageCurrent(stage.key)">
                <span>{{ stageDone(i) ? '✓' : i + 1 }}</span>
                <div>
                  <strong>{{ stage.label }}</strong
                  ><small>{{ stage.detail }}</small>
                </div>
              </li>
            }
          </ol>
          @if (active) {
            <button class="cancel" (click)="cancel()">Cancel processing</button>
          }
          @if (job.status === 'failed') {
            <div class="error" role="alert">
              {{ job.error || 'Processing failed. Please retry with another document.' }}
            </div>
          }
          @if (job.status === 'cancelled') {
            <div class="notice">
              Processing was cancelled. Your existing grammar library was not changed.
            </div>
          }
          @for (warning of job.warnings; track warning) {
            <div class="notice">{{ warning }}</div>
          }
        }
      </section>
    </div>
    @if (job?.status === 'completed') {
      <section class="panel results">
        <div class="step">
          <b>03</b>
          <div>
            <h2>Candidate grammar rules</h2>
            <p>
              {{ job?.rules?.length }} suggestions extracted. Review and add only the rules that are
              ready.
            </p>
          </div>
        </div>
        @if (!job?.rules?.length) {
          <div class="idle">
            <h3>No candidates found</h3>
            <p>Try a document with explicit grammar explanations and examples.</p>
          </div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>PROPOSED RULE</th>
                  <th>LEVEL</th>
                  <th>CONFIDENCE</th>
                  <th>SOURCE EVIDENCE</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                @for (rule of job!.rules; track rule.title; let i = $index) {
                  <tr>
                    <td>
                      <strong>{{ rule.title }}</strong>
                      <p>{{ rule.description }}</p>
                    </td>
                    <td>
                      <span class="level">{{ rule.level }}</span>
                    </td>
                    <td>
                      <div class="confidence">
                        <span [style.width.%]="rule.confidence * 100"></span>
                      </div>
                      <small>{{ rule.confidence * 100 | number: '1.0-0' }}%</small>
                    </td>
                    <td class="evidence">{{ rule.evidence }}</td>
                    <td>
                      <button
                        class="add"
                        [disabled]="added.has(i) || adding === i"
                        (click)="add(rule, i)"
                      >
                        {{ added.has(i) ? 'Added ✓' : adding === i ? 'Adding…' : 'Add rule' }}
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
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
        animation: enter 0.35s ease both;
      }
      .eyebrow {
        font-size: 0.62rem;
        font-weight: 850;
        letter-spacing: 0.14em;
        color: #7964d7;
      }
      header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 20px;
        margin: 12px 0 25px;
      }
      h1 {
        font-size: clamp(2rem, 4vw, 3rem);
        letter-spacing: -0.07em;
        margin: 0;
      }
      header p,
      .step p {
        color: #858197;
        font-size: 0.78rem;
        line-height: 1.55;
        margin: 7px 0 0;
      }
      .pill {
        white-space: nowrap;
        padding: 8px 11px;
        border-radius: 99px;
        background: #effaf5;
        color: #188466;
        font-size: 0.62rem;
        font-weight: 800;
      }
      .layout {
        display: grid;
        grid-template-columns: minmax(280px, 0.9fr) minmax(320px, 1.1fr);
        gap: 15px;
      }
      .panel {
        background: #fff;
        border: 1px solid #e9e7f0;
        border-radius: 17px;
        padding: 21px;
        box-shadow: 0 12px 32px #29234d08;
      }
      .step {
        display: flex;
        gap: 12px;
        align-items: flex-start;
        margin-bottom: 19px;
      }
      .step > b {
        display: grid;
        place-items: center;
        flex: none;
        width: 30px;
        height: 30px;
        border-radius: 10px;
        background: #f1eeff;
        color: #7964d7;
        font-size: 0.65rem;
      }
      .step h2 {
        margin: 0;
        font-size: 1rem;
      }
      .drop {
        display: grid;
        justify-items: center;
        gap: 8px;
        padding: 27px 14px;
        border: 1px dashed #c9c1e8;
        border-radius: 14px;
        background: #faf9ff;
        text-align: center;
        cursor: pointer;
      }
      .drop input {
        display: none;
      }
      .drop.has-file {
        border-color: #7c69d6;
        background: #f7f5ff;
      }
      .file-icon {
        font-size: 1.7rem;
        color: #806bd9;
      }
      .drop strong {
        font-size: 0.78rem;
        overflow-wrap: anywhere;
      }
      .drop small {
        color: #9894a6;
        font-size: 0.6rem;
      }
      .settings {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 11px;
        margin: 20px 0;
      }
      .settings h3 {
        grid-column: 1/-1;
        margin: 0;
        font-size: 0.76rem;
      }
      .settings label {
        display: grid;
        gap: 5px;
        color: #68647a;
        font-size: 0.65rem;
        font-weight: 700;
      }
      .settings input:not([type='checkbox']),
      .settings select {
        width: 100%;
        box-sizing: border-box;
        height: 35px;
        padding: 0 9px;
        border: 1px solid #e8e5f0;
        border-radius: 8px;
        color: #3b3850;
        background: white;
        font: inherit;
      }
      .settings .check {
        display: flex;
        align-items: center;
        grid-column: 1/-1;
      }
      .primary,
      .add,
      .cancel {
        border: 0;
        border-radius: 10px;
        padding: 11px 14px;
        font: inherit;
        font-size: 0.7rem;
        font-weight: 800;
        cursor: pointer;
      }
      .primary {
        width: 100%;
        color: white;
        background: linear-gradient(135deg, #8972ed, #644bd2);
      }
      .primary:disabled,
      .add:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .idle {
        display: grid;
        place-items: center;
        min-height: 270px;
        text-align: center;
        padding: 15px;
      }
      .idle > span {
        font-size: 2rem;
        color: #8a77dc;
      }
      .idle h3 {
        margin: 12px 0 5px;
        font-size: 0.9rem;
      }
      .idle p {
        max-width: 320px;
        color: #9692a5;
        font-size: 0.7rem;
        line-height: 1.6;
      }
      .job-meta,
      .progress-meta {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        align-items: center;
        font-size: 0.68rem;
      }
      .job-meta strong {
        overflow-wrap: anywhere;
      }
      .status {
        padding: 5px 8px;
        border-radius: 99px;
        background: #f2efff;
        color: #715dca;
        text-transform: capitalize;
        font-size: 0.58rem;
        font-weight: 800;
      }
      .status.completed {
        background: #e8f8f2;
        color: #13856a;
      }
      .status.failed,
      .status.cancelled {
        background: #fff0f3;
        color: #b74e65;
      }
      .progress {
        height: 7px;
        margin: 15px 0 8px;
        border-radius: 99px;
        background: #efedf5;
        overflow: hidden;
      }
      .progress span {
        display: block;
        height: 100%;
        background: linear-gradient(90deg, #9a86ee, #5d4ac8);
        transition: width 0.25s;
      }
      .progress-meta {
        color: #8c879d;
        font-size: 0.62rem;
      }
      .progress-meta b {
        color: #6955c6;
      }
      .steps {
        list-style: none;
        padding: 17px 0 0;
        margin: 0;
      }
      .steps li {
        display: flex;
        gap: 11px;
        align-items: flex-start;
        padding: 9px 0;
        opacity: 0.5;
      }
      .steps li.done,
      .steps li.current {
        opacity: 1;
      }
      .steps li > span {
        display: grid;
        place-items: center;
        width: 23px;
        height: 23px;
        flex: none;
        border-radius: 50%;
        border: 1px solid #e4e0ef;
        color: #827b99;
        font-size: 0.6rem;
      }
      .steps li.done > span {
        border-color: #bce9d9;
        background: #e8f8f2;
        color: #13856a;
      }
      .steps li.current > span {
        border-color: #8c79df;
        background: #f1eeff;
        color: #6b56c8;
      }
      .steps strong,
      .steps small {
        display: block;
      }
      .steps strong {
        font-size: 0.69rem;
      }
      .steps small {
        margin-top: 3px;
        color: #9692a5;
        font-size: 0.59rem;
      }
      .cancel {
        margin-top: 13px;
        color: #b64e65;
        background: #fff0f3;
      }
      .error,
      .notice {
        margin-top: 12px;
        padding: 10px 12px;
        border-radius: 9px;
        font-size: 0.68rem;
        line-height: 1.5;
      }
      .error {
        color: #b94f62;
        background: #fff5f7;
        border: 1px solid #f3d9df;
      }
      .notice {
        color: #86611a;
        background: #fff8e9;
      }
      .results {
        margin-top: 16px;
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
        padding: 11px;
        color: #9995a8;
        background: #fbfaff;
        font-size: 0.53rem;
        letter-spacing: 0.08em;
      }
      td {
        padding: 13px 11px;
        border-top: 1px solid #f0eef5;
        vertical-align: top;
        font-size: 0.67rem;
      }
      td strong {
        font-size: 0.73rem;
      }
      td p {
        max-width: 350px;
        color: #858197;
        line-height: 1.5;
        margin: 5px 0 0;
      }
      .level {
        padding: 5px 8px;
        border-radius: 99px;
        background: #f1eeff;
        color: #715dca;
        text-transform: capitalize;
      }
      .confidence {
        width: 65px;
        height: 5px;
        border-radius: 99px;
        background: #efedf5;
        overflow: hidden;
        margin: 5px 0;
      }
      .confidence span {
        display: block;
        height: 100%;
        background: #20ae88;
      }
      .evidence {
        max-width: 240px;
        color: #8a8699;
        line-height: 1.5;
      }
      .add {
        white-space: nowrap;
        color: white;
        background: #715bd0;
        padding: 8px 10px;
      }
      .add:disabled {
        background: #e8f8f2;
        color: #14856c;
        opacity: 1;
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
      @media (max-width: 850px) {
        .layout {
          grid-template-columns: 1fr;
        }
      }
      @media (max-width: 580px) {
        header {
          flex-direction: column;
        }
        .settings {
          grid-template-columns: 1fr 1fr;
        }
        .panel {
          padding: 15px;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .page {
          animation: none;
        }
        .progress span {
          transition: none;
        }
      }
    `,
  ],
})
export class AdminGrammarRag implements OnDestroy {
  private readonly rag = inject(GrammarRagApi);
  private readonly rulesApi = inject(GrammarRulesApi);
  file: File | null = null;
  job: RagJob | null = null;
  error = '';
  uploading = false;
  adding: number | null = null;
  added = new Set<number>();
  private poll?: Subscription;
  options: RagOptions = {
    chunk_size: 900,
    chunk_overlap: 120,
    top_k: 12,
    rerank_top_n: 6,
    use_reranking: true,
    retrieval_mode: 'hybrid',
    language: 'auto',
  };
  stages = [
    { key: 'extracting', label: 'Document extraction', detail: 'Parse text and document metadata' },
    { key: 'chunking', label: 'Chunking', detail: 'Split content with overlap' },
    {
      key: 'planning',
      label: 'Agent planning',
      detail: 'Create multiple grammar-focused search intents',
    },
    {
      key: 'retrieving',
      label: 'Multi-query retrieval',
      detail: 'Collect relevant passages across intents',
    },
    { key: 'reranking', label: 'Reranking', detail: 'Prioritize the strongest evidence' },
    {
      key: 'extracting_rules',
      label: 'Rule extraction',
      detail: 'Generate structured rule candidates',
    },
    {
      key: 'critiquing',
      label: 'Evidence critic',
      detail: 'Reject unsupported or duplicate candidates',
    },
  ];
  get active() {
    return (
      !!this.job &&
      [
        'queued',
        'extracting',
        'chunking',
        'planning',
        'indexing',
        'retrieving',
        'reranking',
        'extracting_rules',
        'critiquing',
      ].includes(this.job.status)
    );
  }
  choose(event: Event) {
    const input = event.target as HTMLInputElement;
    this.file = input.files?.[0] ?? null;
    this.error = '';
  }
  start() {
    if (!this.file || this.uploading || this.active) return;
    this.uploading = true;
    this.error = '';
    this.job = null;
    this.added.clear();
    this.rag.upload(this.file, this.options).subscribe({
      next: (job) => {
        this.job = job;
        this.uploading = false;
        this.watch(job.id);
      },
      error: (e) => {
        this.uploading = false;
        this.error = this.message(
          e,
          'Upload failed. Check file type, size and service availability.',
        );
      },
    });
  }
  private watch(id: string) {
    this.poll?.unsubscribe();
    this.poll = timer(0, 1200)
      .pipe(
        switchMap(() => this.rag.get(id)),
        takeWhile((j) => !['completed', 'failed', 'cancelled'].includes(j.status), true),
      )
      .subscribe({
        next: (j) => (this.job = j),
        error: (e) => {
          this.error = this.message(e, 'Could not refresh job status.');
          this.poll?.unsubscribe();
        },
      });
  }
  cancel() {
    if (!this.job || !this.active) return;
    this.rag.cancel(this.job.id).subscribe({
      next: () => {
        this.poll?.unsubscribe();
        if (this.job)
          this.job = { ...this.job, status: 'cancelled', current_step: 'Processing cancelled' };
      },
      error: (e) =>
        (this.error = this.message(e, 'Cancellation failed. Please refresh the job status.')),
    });
  }
  add(rule: RagCandidate, index: number) {
    if (!this.job || this.added.has(index) || this.adding !== null) return;
    this.adding = index;
    this.rulesApi
      .create({
        title: rule.title.slice(0, 180),
        description: rule.description.slice(0, 3000),
        level: rule.level,
      })
      .subscribe({
        next: () => {
          this.added.add(index);
          this.adding = null;
        },
        error: (e) => {
          this.adding = null;
          this.error = this.message(
            e,
            'Could not add this candidate. Check for duplicate titles and try again.',
          );
        },
      });
  }
  stageDone(i: number): boolean {
    const job = this.job;
    if (job === null) return false;
    if (job.status === 'completed') return true;
    const order = this.stages.findIndex((stage) => stage.key === job.status);
    return order >= 0 && i < order;
  }
  stageCurrent(key: string) {
    return this.job?.status === key;
  }
  private message(e: unknown, fallback: string) {
    const error = e as HttpErrorResponse;
    return typeof error.error?.detail === 'string' ? error.error.detail : fallback;
  }
  ngOnDestroy() {
    this.poll?.unsubscribe();
  }
}
