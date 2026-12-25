import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import {
  GrammarLevel,
  GrammarRule,
  GrammarRuleInput,
  GrammarRulesApi,
} from '../../core/services/grammar-rules.api';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page">
      <div class="eyebrow"><span></span> LANGUAGE QUALITY</div>
      <header class="heading">
        <div>
          <h1>Grammar rules</h1>
          <p>Build and maintain the rule library used across the writing experience.</p>
        </div>
        <button class="primary" type="button" (click)="openCreate()">
          <span>＋</span> New rule
        </button>
      </header>

      <section class="toolbar" aria-label="Rule filters">
        <label class="search"
          ><span>⌕</span
          ><input
            [(ngModel)]="query"
            (keyup.enter)="page = 1; load()"
            placeholder="Search title or description"
            aria-label="Search grammar rules"
        /></label>
        <select [(ngModel)]="level" (change)="page = 1; load()" aria-label="Filter by level">
          <option value="">All levels</option>
          <option value="beginner">Beginner</option>
          <option value="medium">Medium</option>
          <option value="advanced">Advanced</option>
          <option value="pro">Pro</option>
        </select>
        <select [(ngModel)]="sortBy" (change)="load()" aria-label="Sort rules">
          <option value="createdAt">Newest first</option>
          <option value="title">Title</option>
          <option value="level">Level</option>
          <option value="updatedAt">Recently updated</option>
        </select>
      </section>

      @if (error) {
        <div class="error" role="alert">{{ error }}</div>
      }
      <section class="table-card">
        <div class="table-head">
          <div>
            <h2>Rule library</h2>
            <p>{{ total }} {{ total === 1 ? 'rule' : 'rules' }} in your workspace</p>
          </div>
          <span class="count">{{ total }} TOTAL</span>
        </div>
        @if (loading) {
          <div class="empty">
            <span class="spinner"></span>
            <p>Loading grammar rules…</p>
          </div>
        } @else if (rules.length === 0) {
          <div class="empty">
            <span class="empty-icon">✧</span>
            <h3>No grammar rules found</h3>
            <p>Create a rule or adjust your search filters.</p>
            <button class="secondary" type="button" (click)="openCreate()">Create a rule</button>
          </div>
        } @else {
          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>RULE</th>
                  <th>LEVEL</th>
                  <th>LAST UPDATED</th>
                  <th class="actions-col">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                @for (rule of rules; track rule.id) {
                  <tr>
                    <td>
                      <strong>{{ rule.title }}</strong>
                      <p>{{ rule.description }}</p>
                    </td>
                    <td>
                      <span class="level" [class]="'level ' + rule.level">{{ rule.level }}</span>
                    </td>
                    <td class="date">{{ rule.updatedAt | date: 'mediumDate' }}</td>
                    <td class="actions">
                      <button
                        type="button"
                        class="icon-btn"
                        (click)="openEdit(rule)"
                        [attr.aria-label]="'Edit ' + rule.title"
                        title="Edit"
                      >
                        ✎</button
                      ><button
                        type="button"
                        class="icon-btn danger"
                        (click)="openDelete(rule)"
                        [attr.aria-label]="'Delete ' + rule.title"
                        title="Delete"
                      >
                        ⌫
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <footer class="pagination">
            <span
              >Showing {{ (page - 1) * size + 1 }}–{{ Math.min(page * size, total) }} of
              {{ total }}</span
            >
            <div>
              <button
                type="button"
                class="secondary"
                [disabled]="page <= 1"
                (click)="page = page - 1; load()"
              >
                Previous</button
              ><span>Page {{ page }} of {{ pages }}</span
              ><button
                type="button"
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
    </section>

    @if (dialog === 'edit') {
      <div class="backdrop" (click)="closeDialog()">
        <section
          class="dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dialog-title"
          (click)="$event.stopPropagation()"
        >
          <div class="dialog-top">
            <div>
              <span class="dialog-kicker">{{ editing ? 'UPDATE LIBRARY' : 'ADD TO LIBRARY' }}</span>
              <h2 id="dialog-title">{{ editing ? 'Edit grammar rule' : 'Create grammar rule' }}</h2>
            </div>
            <button class="close" type="button" (click)="closeDialog()" aria-label="Close dialog">
              ×
            </button>
          </div>
          <form (ngSubmit)="save()">
            <label
              >Rule title<input
                name="title"
                [(ngModel)]="form.title"
                required
                maxlength="180"
                placeholder="e.g. Present perfect"
            /></label>
            <label
              >Description<textarea
                name="description"
                [(ngModel)]="form.description"
                required
                maxlength="3000"
                rows="4"
                placeholder="Explain the grammar rule and when to use it."
              ></textarea>
            </label>
            <label
              >Difficulty level<select name="level" [(ngModel)]="form.level">
                <option value="beginner">Beginner</option>
                <option value="medium">Medium</option>
                <option value="advanced">Advanced</option>
                <option value="pro">Pro</option>
              </select></label
            >
            @if (error) {
              <p class="form-error" role="alert">{{ error }}</p>
            }
            <div class="dialog-actions">
              <button type="button" class="secondary" (click)="closeDialog()">Cancel</button
              ><button
                class="primary"
                type="submit"
                [disabled]="saving || !form.title.trim() || !form.description.trim()"
              >
                {{ saving ? 'Saving…' : editing ? 'Save changes' : 'Create rule' }}
              </button>
            </div>
          </form>
        </section>
      </div>
    }
    @if (dialog === 'delete' && selected) {
      <div class="backdrop" (click)="closeDialog()">
        <section
          class="dialog confirm"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-title"
          (click)="$event.stopPropagation()"
        >
          <span class="warning-icon">!</span>
          <h2 id="delete-title">Delete this rule?</h2>
          <p>
            <strong>{{ selected.title }}</strong> will be permanently removed from the grammar
            library. This action cannot be undone.
          </p>
          @if (error) {
            <p class="form-error" role="alert">{{ error }}</p>
          }
          <div class="dialog-actions">
            <button class="secondary" type="button" (click)="closeDialog()">Keep rule</button
            ><button class="delete-btn" type="button" [disabled]="saving" (click)="confirmDelete()">
              {{ saving ? 'Deleting…' : 'Delete rule' }}
            </button>
          </div>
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
        animation: enter 0.42s ease both;
      }
      .eyebrow {
        display: flex;
        align-items: center;
        gap: 8px;
        color: #7862d8;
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
      .heading {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 20px;
        margin: 14px 0 27px;
      }
      .heading h1 {
        margin: 0;
        font-size: clamp(2rem, 4vw, 3rem);
        letter-spacing: -0.07em;
      }
      .heading p {
        margin: 8px 0 0;
        color: #7e7b90;
        font-size: 0.85rem;
      }
      .primary,
      .secondary,
      .delete-btn {
        border: 0;
        border-radius: 11px;
        padding: 11px 16px;
        font: inherit;
        font-size: 0.76rem;
        font-weight: 750;
        cursor: pointer;
        transition:
          transform 0.18s,
          box-shadow 0.18s,
          background 0.18s;
      }
      .primary {
        color: white;
        background: linear-gradient(135deg, #8972ed, #644bd2);
        box-shadow: 0 8px 18px #745cdb30;
      }
      .primary:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 12px 24px #745cdb40;
      }
      .primary span {
        font-size: 1.05rem;
        margin-right: 5px;
      }
      .secondary {
        border: 1px solid #e6e3ef;
        color: #625f75;
        background: #fff;
      }
      .secondary:hover:not(:disabled) {
        background: #f7f5ff;
      }
      .toolbar {
        display: flex;
        gap: 10px;
        margin-bottom: 16px;
      }
      .search {
        display: flex;
        align-items: center;
        gap: 9px;
        flex: 1;
        min-width: 180px;
        padding: 0 13px;
        border: 1px solid #e7e5ef;
        border-radius: 12px;
        background: #fff;
      }
      .search span {
        color: #8b7add;
        font-size: 1.25rem;
      }
      .search input {
        width: 100%;
        height: 43px;
        border: 0;
        outline: 0;
        color: #302d45;
        background: transparent;
        font: inherit;
        font-size: 0.76rem;
      }
      .toolbar select,
      .dialog select {
        min-width: 145px;
        padding: 0 12px;
        border: 1px solid #e7e5ef;
        border-radius: 11px;
        color: #5f5c72;
        background: #fff;
        font: inherit;
        font-size: 0.73rem;
      }
      .table-card {
        overflow: hidden;
        border: 1px solid #e9e7f0;
        border-radius: 17px;
        background: #fff;
        box-shadow: 0 12px 32px #29234d08;
      }
      .table-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px 22px;
        border-bottom: 1px solid #f0eef5;
      }
      .table-head h2 {
        margin: 0;
        font-size: 0.98rem;
        letter-spacing: -0.03em;
      }
      .table-head p {
        margin: 5px 0 0;
        color: #9692a5;
        font-size: 0.69rem;
      }
      .count {
        padding: 6px 9px;
        border-radius: 99px;
        color: #7863d1;
        background: #f4f1ff;
        font-size: 0.55rem;
        font-weight: 850;
        letter-spacing: 0.1em;
      }
      .table-scroll {
        overflow: auto;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        text-align: left;
      }
      th {
        padding: 12px 22px;
        color: #9995a8;
        background: #fbfaff;
        font-size: 0.55rem;
        font-weight: 850;
        letter-spacing: 0.1em;
      }
      td {
        padding: 15px 22px;
        border-top: 1px solid #f1eff5;
        font-size: 0.75rem;
      }
      td strong {
        color: #302d44;
        font-size: 0.79rem;
      }
      td p {
        max-width: 520px;
        margin: 5px 0 0;
        color: #858196;
        line-height: 1.5;
      }
      .level {
        display: inline-flex;
        padding: 5px 9px;
        border-radius: 99px;
        text-transform: capitalize;
        font-size: 0.62rem;
        font-weight: 750;
      }
      .beginner {
        color: #14856c;
        background: #e8f8f2;
      }
      .medium {
        color: #9a6b16;
        background: #fff5df;
      }
      .advanced {
        color: #6951c7;
        background: #f0edff;
      }
      .pro {
        color: #b24f69;
        background: #fff0f3;
      }
      .date {
        color: #89869a;
        font-size: 0.68rem;
        white-space: nowrap;
      }
      .actions {
        display: flex;
        gap: 6px;
      }
      .icon-btn {
        width: 31px;
        height: 31px;
        border: 1px solid #e9e6f2;
        border-radius: 9px;
        color: #6d5bd0;
        background: #fff;
        cursor: pointer;
      }
      .icon-btn:hover {
        background: #f5f2ff;
      }
      .icon-btn.danger {
        color: #cb6175;
      }
      .icon-btn.danger:hover {
        background: #fff1f3;
      }
      .actions-col {
        width: 105px;
      }
      .pagination {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 15px 20px;
        border-top: 1px solid #f0eef5;
        color: #8b879a;
        font-size: 0.67rem;
      }
      .pagination > div {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .pagination .secondary {
        padding: 8px 11px;
        font-size: 0.65rem;
      }
      .empty {
        display: grid;
        place-items: center;
        min-height: 220px;
        padding: 24px;
        text-align: center;
      }
      .empty h3 {
        margin: 10px 0 4px;
        font-size: 0.95rem;
      }
      .empty p {
        margin: 0 0 14px;
        color: #9692a5;
        font-size: 0.72rem;
      }
      .empty-icon {
        display: grid;
        place-items: center;
        width: 45px;
        height: 45px;
        border-radius: 15px;
        color: #7c67d7;
        background: #f2efff;
        font-size: 1.4rem;
      }
      .spinner {
        width: 25px;
        height: 25px;
        border: 3px solid #ebe7fb;
        border-top-color: #7861d9;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
      }
      .error,
      .form-error {
        color: #b94f62;
        font-size: 0.73rem;
      }
      .error {
        margin: 0 0 12px;
        padding: 11px 13px;
        border: 1px solid #f3d9df;
        border-radius: 10px;
        background: #fff5f7;
      }
      .backdrop {
        position: fixed;
        z-index: 50;
        inset: 0;
        display: grid;
        place-items: center;
        padding: 20px;
        background: #17142b80;
        backdrop-filter: blur(7px);
        animation: fade 0.18s ease;
      }
      .dialog {
        width: min(100%, 520px);
        padding: 25px;
        border: 1px solid #eeeaf8;
        border-radius: 20px;
        background: #fff;
        box-shadow: 0 28px 80px #17142b40;
        animation: pop 0.22s ease;
      }
      .dialog-top {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 20px;
      }
      .dialog-kicker {
        color: #8b77dc;
        font-size: 0.55rem;
        font-weight: 850;
        letter-spacing: 0.13em;
      }
      .dialog h2 {
        margin: 6px 0 0;
        font-size: 1.35rem;
        letter-spacing: -0.045em;
      }
      .close {
        width: 30px;
        height: 30px;
        border: 0;
        border-radius: 9px;
        color: #7d788e;
        background: #f5f3fa;
        font-size: 1.2rem;
        cursor: pointer;
      }
      .dialog form {
        display: grid;
        gap: 14px;
      }
      .dialog label {
        display: grid;
        gap: 7px;
        color: #5f5b72;
        font-size: 0.7rem;
        font-weight: 750;
      }
      .dialog input,
      .dialog textarea {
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
        resize: vertical;
      }
      .dialog input:focus,
      .dialog textarea:focus,
      .dialog select:focus {
        border-color: #9b89e8;
        box-shadow: 0 0 0 3px #8c77e91a;
      }
      .dialog select {
        height: 40px;
      }
      .dialog-actions {
        display: flex;
        justify-content: flex-end;
        gap: 9px;
        margin-top: 8px;
      }
      .delete-btn {
        color: #fff;
        background: #c94e68;
      }
      .delete-btn:hover:not(:disabled) {
        background: #ad3d57;
      }
      .confirm {
        max-width: 420px;
        text-align: center;
      }
      .warning-icon {
        display: grid;
        place-items: center;
        width: 42px;
        height: 42px;
        margin: 0 auto 12px;
        border-radius: 14px;
        color: #c04d66;
        background: #fff0f3;
        font-weight: 900;
      }
      .confirm p {
        color: #817d91;
        font-size: 0.78rem;
        line-height: 1.65;
      }
      .confirm .dialog-actions {
        justify-content: center;
        margin-top: 20px;
      }
      button:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      @keyframes enter {
        from {
          opacity: 0;
          transform: translateY(9px);
        }
        to {
          opacity: 1;
          transform: none;
        }
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
      @keyframes fade {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      @keyframes pop {
        from {
          opacity: 0;
          transform: translateY(8px) scale(0.98);
        }
        to {
          opacity: 1;
          transform: none;
        }
      }
      @media (max-width: 650px) {
        .heading {
          align-items: flex-start;
          flex-direction: column;
        }
        .toolbar {
          flex-wrap: wrap;
        }
        .search {
          flex-basis: 100%;
        }
        .toolbar select {
          flex: 1;
          min-height: 40px;
        }
        .pagination {
          align-items: flex-start;
          flex-direction: column;
        }
        .pagination > div {
          width: 100%;
          justify-content: space-between;
        }
        td,
        th {
          padding-left: 13px;
          padding-right: 13px;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .page,
        .spinner,
        .backdrop,
        .dialog {
          animation: none;
        }
        .primary,
        .secondary,
        .delete-btn {
          transition: none;
        }
      }
    `,
  ],
})
export class AdminGrammarRules implements OnInit {
  private readonly api = inject(GrammarRulesApi);
  private readonly router = inject(Router);
  readonly Math = Math;
  rules: GrammarRule[] = [];
  page = 1;
  size = 10;
  pages = 0;
  total = 0;
  query = '';
  level = '';
  sortBy = 'createdAt';
  sortOrder = 'desc';
  loading = false;
  saving = false;
  error = '';
  dialog: 'edit' | 'delete' | null = null;
  selected: GrammarRule | null = null;
  editing = false;
  form: GrammarRuleInput = this.emptyForm();

  ngOnInit(): void {
    this.load();
  }

  private emptyForm(): GrammarRuleInput {
    return { title: '', description: '', level: 'beginner' };
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.api
      .list({
        page: this.page,
        size: this.size,
        q: this.query,
        level: this.level,
        sortBy: this.sortBy,
        sortOrder: this.sortOrder,
      })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (result) => {
          this.rules = result.items;
          this.total = result.total;
          this.pages = result.pages;
        },
        error: () =>
          (this.error = 'Could not load grammar rules. Check that the grammar service is running.'),
      });
  }

  openCreate(): void {
    void this.router.navigate(['/admin/grammar-rag']);
  }

  openEdit(rule: GrammarRule): void {
    this.editing = true;
    this.selected = rule;
    this.form = { title: rule.title, description: rule.description, level: rule.level };
    this.error = '';
    this.dialog = 'edit';
  }

  openDelete(rule: GrammarRule): void {
    this.selected = rule;
    this.error = '';
    this.dialog = 'delete';
  }

  save(): void {
    if (!this.form.title.trim() || !this.form.description.trim()) return;
    this.saving = true;
    this.error = '';
    const request =
      this.editing && this.selected
        ? this.api.update(this.selected.id, this.form)
        : this.api.create(this.form);
    request.pipe(finalize(() => (this.saving = false))).subscribe({
      next: () => {
        this.dialog = null;
        this.load();
      },
      error: () =>
        (this.error = 'The rule could not be saved. Check the title is unique and try again.'),
    });
  }

  confirmDelete(): void {
    if (!this.selected) return;
    this.saving = true;
    this.error = '';
    this.api
      .delete(this.selected.id)
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: () => {
          this.dialog = null;
          this.selected = null;
          if (this.page > 1 && this.rules.length === 1) this.page--;
          this.load();
        },
        error: () => (this.error = 'The rule could not be deleted. Please try again.'),
      });
  }

  closeDialog(): void {
    if (!this.saving) this.dialog = null;
  }
}
