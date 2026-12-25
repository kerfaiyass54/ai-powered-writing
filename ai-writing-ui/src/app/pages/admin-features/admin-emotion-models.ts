import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  EmotionDataset,
  EmotionModel,
  EmotionModelsApi,
  TrainingJob,
} from '../../core/services/emotion-models.api';

@Component({
  selector: 'app-admin-emotion-models',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: ` <main class="page">
    <header class="heading">
      <div>
        <p class="eyebrow">ADMIN / MACHINE LEARNING</p>
        <h1>Emotion models</h1>
        <p class="muted">Train, evaluate and activate multi-label emotion classifiers.</p>
      </div>
      <button class="secondary" type="button" (click)="refresh()">Refresh</button>
    </header>
    <section class="panel dataset">
      <div>
        <h2>Training dataset</h2>
        <p class="muted">
          Google Research GoEmotions · 27 emotions + neutral · English Reddit comments
        </p>
        @if (dataset) {
          <p class="status" [class.ready]="dataset.status === 'ready'">
            {{ dataset.status === 'ready' ? 'Dataset ready' : 'Dataset not imported' }}
          </p>
          @if (dataset.splits) {
            <p class="muted">
              Train: {{ dataset.splits['train'] | number }} · Validation:
              {{ dataset.splits['dev'] | number }} · Test: {{ dataset.splits['test'] | number }}
            </p>
          }
          <p class="muted labels">{{ dataset.labels.join(' · ') }}</p>
          <a [href]="dataset.source" target="_blank" rel="noopener">Dataset source</a>
        }
      </div>
      <button type="button" (click)="importDataset()" [disabled]="busy">
        {{ busy ? 'Working…' : 'Import GoEmotions' }}
      </button>
    </section>
    <section class="panel">
      <h2>New training experiment</h2>
      <p class="muted">
        Experiments compare validation metrics. The untouched test split is reserved for the
        selected active model.
      </p>
      <div class="train-row">
        <label
          >Algorithm<select [(ngModel)]="algorithm">
            <option value="logistic_regression">TF-IDF + Logistic Regression</option>
            <option value="linear_svm">TF-IDF + Linear SVM</option>
            <option value="multinomial_nb">TF-IDF + Multinomial Naive Bayes</option>
          </select></label
        ><button
          type="button"
          (click)="startTraining()"
          [disabled]="busy || dataset?.status !== 'ready'"
        >
          Start training
        </button>
      </div>
      <p class="hint">
        Compare candidates using validation Macro F1. The untouched test split is reserved for one
        final evaluation of the active model.
      </p>
      @if (message) {
        <p class="message">{{ message }}</p>
      }
    </section>
    <section class="panel">
      <div class="section-title">
        <h2>Training experiments</h2>
        <span>{{ jobs.length }} jobs</span>
      </div>
      @if (!jobs.length) {
        <p class="muted">No training jobs yet.</p>
      }
      @for (job of jobs; track job.id) {
        <article class="row">
          <div>
            <strong>{{ job.algorithm }}</strong
            ><small>{{ job.createdAt | date: 'medium' }}</small>
          </div>
          <span
            class="pill"
            [class.ready]="job.status === 'completed'"
            [class.failed]="job.status === 'failed'"
            >{{ job.status }}</span
          >
          @if (job.validationMetrics) {
            <span class="metric"
              >Validation Macro F1: {{ job.validationMetrics['macroF1'] | number: '1.3-3' }}</span
            >
          }
          @if (job.error) {
            <small class="error">{{ job.error }}</small>
          }
        </article>
      }
    </section>
    <section class="panel">
      <div class="section-title">
        <h2>Model registry</h2>
        <span>{{ models.length }} candidates</span>
      </div>
      @if (!models.length) {
        <p class="muted">Train a model to populate the registry.</p>
      }
      @for (model of models; track model.id) {
        <article class="model">
          <div class="model-head">
            <div>
              <strong>{{ model.name }}</strong
              ><small>{{ model.algorithm }} · {{ model.createdAt | date: 'medium' }}</small>
            </div>
            @if (model.status === 'active') {
              <span class="pill ready">Active</span>
            } @else {
              <button class="secondary" type="button" (click)="activate(model)" [disabled]="busy">
                Activate
              </button>
            }
            @if (model.status === 'active' && !finalTestModelId) {
              <button
                class="secondary"
                type="button"
                (click)="evaluateTest(model)"
                [disabled]="busy"
              >
                Run final test evaluation
              </button>
            }
          </div>
          <div class="metrics">
            <span
              >Validation Macro F1
              <b>{{ model.validationMetrics['macroF1'] | number: '1.3-3' }}</b></span
            ><span
              >Validation Micro F1
              <b>{{ model.validationMetrics['microF1'] | number: '1.3-3' }}</b></span
            >
            @if (model.testMetrics) {
              <span
                >Final test Macro F1
                <b>{{ model.testMetrics['macroF1'] | number: '1.3-3' }}</b></span
              ><span
                >Final test Micro F1
                <b>{{ model.testMetrics['microF1'] | number: '1.3-3' }}</b></span
              ><span
                >Final test subset accuracy
                <b>{{ model.testMetrics['subsetAccuracy'] | number: '1.3-3' }}</b></span
              >
            }
          </div>
        </article>
      }
    </section>
    <p class="footnote">
      Emotion predictions are estimates from text, not definitive statements about a person's
      internal feelings. GoEmotions is English-only and reflects limitations of its Reddit source
      and annotation process.
    </p>
  </main>`,
  styles: [
    `
      :host {
        display: block;
        color: #182230;
      }
      .page {
        max-width: 1120px;
        margin: 0 auto;
        padding: 28px 24px 56px;
      }
      .heading,
      .section-title,
      .model-head,
      .train-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
      }
      .heading {
        margin-bottom: 22px;
      }
      .eyebrow {
        font-size: 11px;
        letter-spacing: 0.12em;
        color: #64748b;
        font-weight: 700;
      }
      h1 {
        font-size: 30px;
        margin: 5px 0;
      }
      h2 {
        font-size: 18px;
        margin: 0 0 8px;
      }
      .muted,
      .hint,
      .footnote {
        color: #64748b;
        font-size: 13px;
        line-height: 1.55;
      }
      .panel {
        background: #fff;
        border: 1px solid #e2e8f0;
        border-radius: 14px;
        padding: 20px;
        margin: 16px 0;
      }
      .dataset {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 20px;
      }
      .status,
      .pill {
        display: inline-block;
        padding: 5px 9px;
        border-radius: 999px;
        background: #f1f5f9;
        color: #475569;
        font-size: 12px;
      }
      .ready {
        background: #dcfce7;
        color: #166534;
      }
      .failed {
        background: #fee2e2;
        color: #991b1b;
      }
      .labels {
        max-width: 760px;
      }
      .train-row {
        justify-content: flex-start;
        flex-wrap: wrap;
      }
      label {
        display: grid;
        gap: 7px;
        font-size: 13px;
        font-weight: 600;
      }
      select {
        min-width: 270px;
        padding: 10px;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        background: #fff;
      }
      button {
        border: 0;
        border-radius: 8px;
        padding: 10px 15px;
        background: #243b63;
        color: white;
        font-weight: 600;
        cursor: pointer;
      }
      button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      button.secondary {
        background: #eef2f7;
        color: #26364b;
      }
      .hint {
        margin-top: 12px;
      }
      .message {
        color: #166534;
        font-size: 13px;
      }
      .row {
        display: flex;
        align-items: center;
        gap: 18px;
        padding: 13px 0;
        border-top: 1px solid #edf1f5;
        flex-wrap: wrap;
      }
      .row > div {
        display: grid;
        gap: 4px;
        min-width: 180px;
      }
      .row small,
      .model-head small {
        color: #64748b;
        font-size: 12px;
      }
      .metric {
        font-size: 12px;
        color: #475569;
      }
      .model {
        padding: 16px 0;
        border-top: 1px solid #edf1f5;
      }
      .metrics {
        display: flex;
        flex-wrap: wrap;
        gap: 10px 22px;
        margin-top: 14px;
      }
      .metrics span {
        font-size: 12px;
        color: #64748b;
      }
      .metrics b {
        color: #182230;
        margin-left: 4px;
      }
      .error {
        color: #b91c1c;
      }
      .footnote {
        margin-top: 20px;
      }
      a {
        font-size: 13px;
        color: #315d9b;
      }
    `,
  ],
})
export class AdminEmotionModels implements OnInit {
  private readonly api = inject(EmotionModelsApi);
  dataset?: EmotionDataset;
  jobs: TrainingJob[] = [];
  models: EmotionModel[] = [];
  algorithm = 'logistic_regression';
  busy = false;
  message = '';
  finalTestModelId = '';
  ngOnInit(): void {
    this.refresh();
  }
  refresh(): void {
    this.api
      .datasets()
      .subscribe({
        next: (r) => (this.dataset = r.items[0]),
        error: () => (this.message = 'Could not load dataset status.'),
      });
    this.api
      .jobs()
      .subscribe({
        next: (r) => (this.jobs = r.items),
        error: () => (this.message = 'Could not load training jobs.'),
      });
    this.api.models().subscribe({
      next: (r) => {
        this.models = r.items;
        this.finalTestModelId = r.finalTestModelId ?? '';
      },
      error: () => (this.message = 'Could not load model registry.'),
    });
  }
  importDataset(): void {
    this.busy = true;
    this.message = 'Importing the official GoEmotions files…';
    this.api.importGoEmotions().subscribe({
      next: () => {
        this.busy = false;
        this.message = 'GoEmotions imported successfully.';
        this.refresh();
      },
      error: (e) => {
        this.busy = false;
        this.message = e?.error?.detail ?? 'Dataset import failed.';
      },
    });
  }
  startTraining(): void {
    this.busy = true;
    this.message = 'Training job submitted.';
    this.api.train(this.algorithm).subscribe({
      next: () => {
        this.busy = false;
        this.refresh();
      },
      error: (e) => {
        this.busy = false;
        this.message = e?.error?.detail ?? 'Could not start training.';
      },
    });
  }
  evaluateTest(model: EmotionModel): void {
    this.busy = true;
    this.api.evaluateTest(model.id).subscribe({
      next: () => {
        this.busy = false;
        this.message = 'Final holdout test evaluation completed.';
        this.refresh();
      },
      error: (e) => {
        this.busy = false;
        this.message = e?.error?.detail ?? 'Final test evaluation failed.';
      },
    });
  }
  activate(model: EmotionModel): void {
    this.busy = true;
    this.api.activate(model.id).subscribe({
      next: () => {
        this.busy = false;
        this.message = model.name + ' is now active.';
        this.refresh();
      },
      error: (e) => {
        this.busy = false;
        this.message = e?.error?.detail ?? 'Could not activate model.';
      },
    });
  }
}
