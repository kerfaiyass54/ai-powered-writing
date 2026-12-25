import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { CsvPreview, CsvPreviewItem, TextInput, TextsApi } from '../../core/services/texts.api';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="page">
      <a class="back" routerLink="/admin/texts">← Back to texts</a>
      <div class="eyebrow">TEXT INGESTION</div>
      <h1>Add texts</h1>
      <p class="lead">Choose how you want to bring new writing into the library.</p>
      <div class="stepper">
        <div [class.active]="step === 1" [class.done]="step > 1">
          <span>1</span><b>Choose source</b>
        </div>
        <i></i>
        <div [class.active]="step === 2" [class.done]="step > 2">
          <span>2</span><b>Prepare content</b>
        </div>
        <i></i>
        <div [class.active]="step === 3"><span>3</span><b>Review & save</b></div>
      </div>
      @if (step === 1) {
        <section class="panel">
          <h2>How would you like to add texts?</h2>
          <p>Select a source to continue.</p>
          <div class="choices">
            <button type="button" class="choice" (click)="mode = 'manual'; step = 2">
              <span>✎</span><strong>Manual entry</strong
              ><small>Write one text using the standard fields.</small></button
            ><button type="button" class="choice" (click)="mode = 'csv'; step = 2">
              <span>▤</span><strong>CSV import</strong
              ><small>Upload a CSV and preview extracted text records.</small>
            </button>
          </div>
        </section>
      } @else if (step === 2 && mode === 'manual') {
        <section class="panel">
          <h2>Text information</h2>
          <form (ngSubmit)="saveManual()">
            <label
              >Title<input
                name="title"
                [(ngModel)]="manual.title"
                required
                maxlength="180" /></label
            ><label
              >Description<input
                name="description"
                [(ngModel)]="manual.description"
                maxlength="2000" /></label
            ><label
              >Creator ID<input name="creatorId" [(ngModel)]="manual.creatorId" required /></label
            ><label
              >Text content<textarea
                name="content"
                [(ngModel)]="manual.content"
                required
                rows="12"
              ></textarea>
            </label>
            <div class="buttons">
              <button class="secondary" type="button" (click)="step = 1">Previous</button
              ><button class="primary" type="submit" [disabled]="saving">Save text</button>
            </div>
          </form>
        </section>
      } @else if (step === 2 && mode === 'csv') {
        <section class="panel">
          <h2>Upload CSV file</h2>
          <p>The analysis agent can map different column names. Maximum 5 MB and 500 rows.</p>
          <label
            >Desired attributes (optional)<textarea
              name="desiredAttributes"
              [(ngModel)]="desiredAttributes"
              rows="3"
              placeholder="Example: extract language, topic, difficulty and audience from each row"
            ></textarea></label
          ><label class="upload"
            ><input type="file" accept=".csv,text/csv" (change)="onFile($event)" /><span>⇧</span
            ><strong>{{ file?.name || 'Choose a CSV file' }}</strong
            ><small>UTF-8 CSV</small></label
          >
          <div class="buttons">
            <button class="secondary" type="button" (click)="step = 1">Previous</button
            ><button class="primary" type="button" [disabled]="!file || saving" (click)="preview()">
              Extract records
            </button>
          </div>
        </section>
      } @else if (step === 3 && previewData) {
        <section class="panel">
          <div class="review-head">
            <div>
              <h2>Review extracted records</h2>
              <p>{{ previewData.filename }} · {{ previewData.totalRows }} rows detected</p>
            </div>
            <div class="metrics">
              <span>{{ previewData.validRows }} valid</span
              ><span>{{ previewData.invalidRows }} invalid</span>
            </div>
          </div>
          <div class="selection">
            <label
              ><input
                type="checkbox"
                [checked]="selectedCount === validRows.length && validRows.length > 0"
                (change)="toggleAll($event)"
              />
              Select all valid records ({{ selectedCount }} selected)</label
            >
          </div>
          <div class="records">
            @for (row of previewData.items; track row.lineNumber) {
              <label class="record" [class.invalid]="!row.valid"
                ><input
                  type="checkbox"
                  [disabled]="!row.valid"
                  [checked]="selected.has(row.lineNumber)"
                  (change)="toggleRow(row, $event)"
                /><span
                  ><strong
                    >Row {{ row.lineNumber }} · {{ row.text?.title || 'Invalid record' }}</strong
                  ><small
                    >{{ row.text?.description || row.errors[0]?.message || 'No description'
                    }}{{
                      row.attributes && hasAttributes(row.attributes)
                        ? ' · ' + formatAttributes(row.attributes)
                        : ''
                    }}</small
                  ></span
                ><em>{{ row.valid ? 'Ready' : 'Needs correction' }}</em></label
              >
            }
          </div>
          <div class="buttons">
            <button class="secondary" type="button" (click)="step = 2">Back</button
            ><button
              class="primary"
              type="button"
              [disabled]="selectedCount === 0 || saving"
              (click)="saveSelected()"
            >
              {{ saving ? 'Saving…' : 'Save selected texts' }}
            </button>
          </div>
        </section>
      }
      @if (error) {
        <p class="error" role="alert">{{ error }}</p>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        color: #2d2942;
      }
      .page {
        max-width: 900px;
        margin: auto;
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
      .eyebrow {
        color: #7760d8;
        font-size: 0.59rem;
        font-weight: 850;
        letter-spacing: 0.14em;
      }
      h1 {
        margin: 7px 0;
        font-size: clamp(2rem, 4vw, 2.8rem);
        letter-spacing: -0.065em;
      }
      .lead {
        margin: 0;
        color: #858196;
        font-size: 0.8rem;
      }
      .stepper {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 28px 0;
      }
      .stepper > div {
        display: flex;
        align-items: center;
        gap: 8px;
        color: #aaa6b7;
        font-size: 0.67rem;
      }
      .stepper span {
        display: grid;
        place-items: center;
        width: 28px;
        height: 28px;
        border: 1px solid #e5e2ed;
        border-radius: 50%;
        background: #fff;
        font-size: 0.7rem;
        font-weight: 800;
      }
      .stepper .active {
        color: #6650d0;
      }
      .stepper .active span,
      .stepper .done span {
        border-color: #8069dc;
        color: white;
        background: #8069dc;
      }
      .stepper .done {
        color: #198a73;
      }
      .stepper i {
        height: 1px;
        flex: 1;
        background: #e8e5f0;
      }
      .panel {
        padding: 25px;
        border: 1px solid #e9e7f0;
        border-radius: 18px;
        background: #fff;
        box-shadow: 0 12px 32px #29234d08;
      }
      .panel h2 {
        margin: 0 0 5px;
        font-size: 1.05rem;
        letter-spacing: -0.03em;
      }
      .panel > p,
      .review-head p {
        margin: 0 0 18px;
        color: #898599;
        font-size: 0.72rem;
      }
      .choices {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 13px;
        margin-top: 22px;
      }
      .choice {
        display: grid;
        justify-items: start;
        gap: 8px;
        padding: 20px;
        border: 1px solid #e9e6f1;
        border-radius: 14px;
        color: #3d3952;
        background: linear-gradient(145deg, #fff, #fbfaff);
        text-align: left;
        cursor: pointer;
        transition:
          transform 0.2s,
          border-color 0.2s,
          box-shadow 0.2s;
      }
      .choice:hover {
        transform: translateY(-3px);
        border-color: #cfc5f5;
        box-shadow: 0 12px 25px #5c4db014;
      }
      .choice > span {
        display: grid;
        place-items: center;
        width: 38px;
        height: 38px;
        border-radius: 12px;
        color: #725bd7;
        background: #f1eeff;
        font-size: 1.1rem;
      }
      .choice strong {
        font-size: 0.84rem;
      }
      .choice small {
        color: #898599;
        font-size: 0.7rem;
        line-height: 1.5;
      }
      .panel form {
        display: grid;
        gap: 13px;
        margin-top: 18px;
      }
      .panel form label {
        display: grid;
        gap: 7px;
        color: #5f5b72;
        font-size: 0.7rem;
        font-weight: 750;
      }
      .panel input:not([type='checkbox']):not([type='file']),
      .panel textarea {
        width: 100%;
        box-sizing: border-box;
        padding: 11px 12px;
        border: 1px solid #e5e2ed;
        border-radius: 10px;
        outline: 0;
        color: #302d45;
        background: #fff;
        font: inherit;
        font-size: 0.75rem;
      }
      .panel textarea {
        resize: vertical;
        line-height: 1.6;
      }
      .panel input:focus,
      .panel textarea:focus {
        border-color: #9b89e8;
        box-shadow: 0 0 0 3px #8c77e91a;
      }
      .buttons {
        display: flex;
        justify-content: flex-end;
        gap: 9px;
        margin-top: 20px;
      }
      .primary,
      .secondary {
        padding: 10px 15px;
        border: 0;
        border-radius: 10px;
        font: inherit;
        font-size: 0.72rem;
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
      .primary:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .upload {
        display: grid;
        place-items: center;
        gap: 7px;
        margin: 22px 0;
        padding: 34px;
        border: 1px dashed #cfc8e9;
        border-radius: 14px;
        color: #7160c8;
        background: #faf9ff;
        cursor: pointer;
      }
      .upload input {
        max-width: 220px;
      }
      .upload > span {
        font-size: 1.5rem;
      }
      .upload strong {
        font-size: 0.78rem;
      }
      .upload small {
        color: #9692a5;
        font-size: 0.65rem;
      }
      .review-head {
        display: flex;
        justify-content: space-between;
        gap: 15px;
      }
      .metrics {
        display: flex;
        gap: 6px;
      }
      .metrics span {
        height: max-content;
        padding: 6px 8px;
        border-radius: 99px;
        color: #16856c;
        background: #e9f8f2;
        font-size: 0.58rem;
        font-weight: 800;
      }
      .metrics span:last-child {
        color: #a36d1d;
        background: #fff5df;
      }
      .selection {
        padding: 10px 12px;
        border: 1px solid #ece9f4;
        border-radius: 10px;
        color: #6e6a80;
        font-size: 0.68rem;
      }
      .records {
        max-height: 360px;
        overflow: auto;
        margin-top: 10px;
        border: 1px solid #eeecf3;
        border-radius: 12px;
      }
      .record {
        display: flex;
        align-items: center;
        gap: 11px;
        padding: 12px;
        border-top: 1px solid #f0eef5;
        cursor: pointer;
      }
      .record:first-child {
        border-top: 0;
      }
      .record > span {
        display: grid;
        gap: 4px;
        flex: 1;
        min-width: 0;
      }
      .record strong {
        overflow: hidden;
        color: #3d3952;
        font-size: 0.7rem;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .record small {
        overflow: hidden;
        color: #898599;
        font-size: 0.64rem;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .record em {
        color: #16856c;
        font-size: 0.58rem;
        font-style: normal;
        font-weight: 750;
      }
      .record.invalid {
        opacity: 0.65;
      }
      .record.invalid em {
        color: #b27626;
      }
      .error {
        margin-top: 14px;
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
      @media (max-width: 650px) {
        .choices {
          grid-template-columns: 1fr;
        }
        .stepper {
          gap: 6px;
        }
        .stepper > div {
          gap: 5px;
        }
        .stepper b {
          font-size: 0.58rem;
        }
        .panel {
          padding: 18px;
        }
        .review-head {
          flex-direction: column;
        }
        .record em {
          display: none;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .page,
        .choice {
          animation: none;
          transition: none;
        }
      }
    `,
  ],
})
export class AdminTextCreate {
  private readonly api = inject(TextsApi);
  private readonly router = inject(Router);
  step = 1;
  mode: 'manual' | 'csv' = 'manual';
  saving = false;
  error = '';
  file: File | null = null;
  previewData: CsvPreview | null = null;
  desiredAttributes = '';
  selected = new Set<number>();
  manual: TextInput = { title: '', description: '', content: '', creatorId: 'admin' };
  get validRows(): CsvPreviewItem[] {
    return this.previewData?.items.filter((row) => row.valid) ?? [];
  }
  get selectedCount(): number {
    return this.selected.size;
  }
  hasAttributes(attributes: Record<string, unknown>): boolean {
    return Object.keys(attributes).length > 0;
  }
  formatAttributes(attributes: Record<string, unknown>): string {
    return Object.entries(attributes)
      .map(([key, value]) => key + ': ' + String(value))
      .join(' · ');
  }
  onFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.file = input.files?.[0] ?? null;
    this.previewData = null;
    this.selected.clear();
    this.error = '';
  }
  preview(): void {
    if (!this.file) return;
    this.saving = true;
    this.error = '';
    this.api
      .previewCsv(this.file, this.desiredAttributes)
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: (data) => {
          this.previewData = data;
          this.selected = new Set(
            data.items.filter((row) => row.valid).map((row) => row.lineNumber),
          );
          this.step = 3;
        },
        error: () =>
          (this.error = 'CSV extraction failed. Check the required columns and file encoding.'),
      });
  }
  toggleAll(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.selected = checked
      ? new Set(this.validRows.map((row) => row.lineNumber))
      : new Set<number>();
  }
  toggleRow(row: CsvPreviewItem, event: Event): void {
    const next = new Set(this.selected);
    if ((event.target as HTMLInputElement).checked) next.add(row.lineNumber);
    else next.delete(row.lineNumber);
    this.selected = next;
  }
  saveManual(): void {
    this.saving = true;
    this.error = '';
    this.api
      .create({ ...this.manual, description: (this.manual.description ?? '').trim() || null })
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: (text) => this.router.navigate(['/admin/texts', text.id]),
        error: () => (this.error = 'Text could not be saved. Check the fields and try again.'),
      });
  }
  saveSelected(): void {
    const chosen = this.validRows.filter((row) => this.selected.has(row.lineNumber) && row.text);
    if (!chosen.length) return;
    this.saving = true;
    this.error = '';
    let completed = 0;
    let failed = 0;
    const finish = () => {
      if (completed + failed === chosen.length) {
        this.saving = false;
        if (failed)
          this.error = `${completed} texts saved; ${failed} failed. You can retry failed rows by re-uploading the CSV.`;
        else this.router.navigate(['/admin/texts']);
      }
    };
    chosen.forEach((row) =>
      this.api.create(row.text!).subscribe({
        next: () => {
          completed++;
          finish();
        },
        error: () => {
          failed++;
          finish();
        },
      }),
    );
  }
}
