import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { UserWritingApi } from '../../../core/services/user-writing.api';

@Component({
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="page">
      <p class="eyebrow"><span></span> WRITING STUDIO</p>
      <h1>Turn your idea <span>into something real.</span></h1>
      <p class="lead">
        Write freely, then choose whether to keep it as a draft or add it to your text library.
      </p>
      <form class="editor" (ngSubmit)="saveText()">
        <label
          >Creator ID<input
            name="creatorId"
            [(ngModel)]="form.creatorId"
            required
            placeholder="Your user ID"
        /></label>
        <label
          >Title<input
            name="title"
            [(ngModel)]="form.title"
            required
            maxlength="180"
            placeholder="Give your text a title"
        /></label>
        <label
          >Description <small>Optional</small
          ><input
            name="description"
            [(ngModel)]="form.description"
            maxlength="2000"
            placeholder="A short summary"
        /></label>
        <label
          >Content<textarea
            name="content"
            [(ngModel)]="form.content"
            required
            rows="16"
            placeholder="Start writing here…"
          ></textarea>
        </label>
        @if (error) {
          <p class="error" role="alert">{{ error }}</p>
        }
        @if (success) {
          <p class="success" role="status">{{ success }}</p>
        }
        <footer>
          <span>Choose how to save your work.</span>
          <div>
            <button
              class="draft"
              type="button"
              [disabled]="saving || !form.creatorId.trim() || !form.content.trim()"
              (click)="saveDraft()"
            >
              {{ savingDraft ? 'Saving draft…' : 'Save as draft' }}</button
            ><button
              class="primary"
              type="submit"
              [disabled]="
                saving || !form.creatorId.trim() || !form.title.trim() || !form.content.trim()
              "
            >
              {{ savingText ? 'Saving text…' : 'Save text' }}
            </button>
          </div>
        </footer>
      </form>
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
        animation: rise 0.45s ease both;
      }
      .eyebrow {
        display: flex;
        align-items: center;
        gap: 8px;
        color: #7760d8;
        font-size: 0.62rem;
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
        margin: 15px 0 8px;
        font-size: clamp(2rem, 4vw, 3rem);
        line-height: 1.08;
        letter-spacing: -0.07em;
      }
      h1 span {
        color: #765dde;
      }
      .lead {
        margin: 0;
        color: #858196;
        font-size: 0.82rem;
      }
      .editor {
        display: grid;
        gap: 14px;
        margin-top: 25px;
        padding: 23px;
        border: 1px solid #e8e6f0;
        border-radius: 18px;
        background: #fff;
        box-shadow: 0 15px 45px #29234d0b;
      }
      .editor label {
        display: grid;
        gap: 7px;
        color: #5f5b72;
        font-size: 0.7rem;
        font-weight: 750;
      }
      .editor small {
        display: inline;
        color: #a09bad;
        font-weight: 500;
      }
      .editor input,
      .editor textarea {
        width: 100%;
        box-sizing: border-box;
        padding: 11px 12px;
        border: 1px solid #e5e2ed;
        border-radius: 10px;
        outline: 0;
        color: #302d45;
        background: #fff;
        font: inherit;
        font-size: 0.76rem;
      }
      .editor textarea {
        resize: vertical;
        line-height: 1.7;
      }
      .editor input:focus,
      .editor textarea:focus {
        border-color: #9b89e8;
        box-shadow: 0 0 0 3px #8c77e91a;
      }
      .editor footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        padding-top: 15px;
        border-top: 1px solid #efedf4;
        color: #8b879a;
        font-size: 0.67rem;
      }
      .editor footer > div {
        display: flex;
        gap: 8px;
      }
      .primary,
      .draft {
        padding: 10px 14px;
        border: 0;
        border-radius: 10px;
        font: inherit;
        font-size: 0.71rem;
        font-weight: 750;
        cursor: pointer;
      }
      .primary {
        color: white;
        background: linear-gradient(135deg, #8972ed, #644bd2);
      }
      .draft {
        border: 1px solid #e3def4;
        color: #6e59c9;
        background: #f8f6ff;
      }
      .primary:disabled,
      .draft:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .error,
      .success {
        margin: 0;
        padding: 10px 12px;
        border-radius: 9px;
        font-size: 0.7rem;
      }
      .error {
        color: #b94f62;
        background: #fff4f6;
      }
      .success {
        color: #16856c;
        background: #eaf8f3;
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
      @media (max-width: 600px) {
        .editor {
          padding: 17px;
        }
        .editor footer {
          align-items: flex-start;
          flex-direction: column;
        }
        .editor footer button {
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
export class UserEditor {
  private readonly api = inject(UserWritingApi);
  private readonly router = inject(Router);
  form = { creatorId: '', title: '', description: '', content: '' };
  saving = false;
  savingDraft = false;
  savingText = false;
  error = '';
  success = '';

  saveDraft(): void {
    this.saving = true;
    this.savingDraft = true;
    this.error = '';
    this.success = '';
    this.api
      .createDraft({ creatorId: this.form.creatorId, content: this.form.content })
      .pipe(
        finalize(() => {
          this.saving = false;
          this.savingDraft = false;
        }),
      )
      .subscribe({
        next: () => {
          this.success = 'Draft saved. You can find it in My documents.';
        },
        error: () => {
          this.error = 'Could not save your draft. Check your user ID and try again.';
        },
      });
  }

  saveText(): void {
    this.saving = true;
    this.savingText = true;
    this.error = '';
    this.success = '';
    this.api
      .createText({ ...this.form, description: (this.form.description ?? '').trim() || null })
      .pipe(
        finalize(() => {
          this.saving = false;
          this.savingText = false;
        }),
      )
      .subscribe({
        next: () =>
          this.router.navigate(['/user/history'], {
            queryParams: { creatorId: this.form.creatorId },
          }),
        error: () => {
          this.error = 'Could not save your text. Check the required fields and try again.';
        },
      });
  }
}
