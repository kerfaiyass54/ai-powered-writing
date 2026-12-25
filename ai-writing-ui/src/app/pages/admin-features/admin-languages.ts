import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Language, LanguagesApi } from '../../core/services/languages.api';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: ` <section class="page">
    <p class="eyebrow">LANGUAGE CATALOGUE</p>
    <header>
      <div>
        <h1>Languages</h1>
        <p>Manage the languages available to translation and terminology workflows.</p>
      </div>
      <button (click)="open()">＋ Add language</button>
    </header>
    @if (error) {
      <p class="error" role="alert">{{ error }}</p>
    }
    @if (loading) {
      <p>Loading languages…</p>
    } @else if (!items.length) {
      <p class="empty">No languages have been added.</p>
    } @else {
      <section class="panel">
        @for (item of items; track item.id) {
          <article>
            <div>
              <h3>
                {{ item.name }} <small>{{ item.code }}</small>
              </h3>
              <p>{{ item.country }} · {{ item.id }}</p>
            </div>
            <div>
              <button class="light" (click)="open(item)">Edit</button
              ><button class="danger" (click)="remove(item)">Delete</button>
            </div>
          </article>
        }
      </section>
    }
    @if (dialog) {
      <div class="backdrop">
        <section class="dialog">
          <h2>{{ editing ? 'Edit language' : 'Add language' }}</h2>
          <label>Language name<input [(ngModel)]="form.name" /></label
          ><label
            >Language code<input [(ngModel)]="form.code" placeholder="e.g. en, fr, de" /></label
          ><label>Country<input [(ngModel)]="form.country" /></label>
          <footer>
            <button class="light" (click)="dialog = false">Cancel</button
            ><button
              [disabled]="saving || !form.name.trim() || !form.code.trim() || !form.country.trim()"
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
        gap: 15px;
        margin: 12px 0 22px;
      }
      h1 {
        font-size: 2.5rem;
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
        padding: 10px 14px;
        background: #725bd5;
        color: #fff;
        font-weight: 700;
        cursor: pointer;
      }
      .panel {
        padding: 18px;
        border: 1px solid #e9e7f0;
        border-radius: 15px;
        background: #fff;
      }
      article {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        padding: 14px 0;
        border-bottom: 1px solid #eee;
      }
      article:last-child {
        border: 0;
      }
      h3 {
        margin: 0;
        font-size: 0.9rem;
      }
      h3 small {
        margin-left: 7px;
        color: #7a68d4;
      }
      article p {
        margin: 5px 0 0;
        color: #888;
        font-size: 0.7rem;
      }
      .light {
        background: #fff;
        border: 1px solid #e5e2ed;
        color: #5d5870;
        margin-right: 6px;
      }
      .danger {
        background: #fff0f2;
        color: #b24b60;
      }
      .eyebrow {
        color: #7964d7;
        font-size: 0.65rem;
        font-weight: 800;
        letter-spacing: 0.14em;
      }
      .backdrop {
        position: fixed;
        inset: 0;
        background: #17132966;
        display: grid;
        place-items: center;
        z-index: 20;
      }
      .dialog {
        width: min(440px, calc(100% - 32px));
        padding: 22px;
        border-radius: 16px;
        background: white;
      }
      .dialog label {
        display: grid;
        gap: 6px;
        margin: 12px 0;
        font-size: 0.75rem;
      }
      .dialog input {
        padding: 11px;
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
export class AdminLanguages implements OnInit {
  private api = inject(LanguagesApi);
  items: Language[] = [];
  loading = false;
  saving = false;
  dialog = false;
  error = '';
  editing: Language | null = null;
  form = { name: '', code: '', country: '' };
  ngOnInit() {
    this.load();
  }
  load() {
    this.loading = true;
    this.api.list().subscribe({
      next: (v) => {
        this.items = v;
        this.loading = false;
      },
      error: () => {
        this.error = 'Could not load languages.';
        this.loading = false;
      },
    });
  }
  open(item?: Language) {
    this.editing = item ?? null;
    this.form = item
      ? { name: item.name, code: item.code, country: item.country }
      : { name: '', code: '', country: '' };
    this.error = '';
    this.dialog = true;
  }
  save() {
    this.saving = true;
    const call = this.editing
      ? this.api.update(this.editing.id, this.form)
      : this.api.create(this.form);
    call.subscribe({
      next: () => {
        this.dialog = false;
        this.saving = false;
        this.load();
      },
      error: () => {
        this.error = 'Could not save language.';
        this.saving = false;
      },
    });
  }
  remove(item: Language) {
    if (!confirm('Delete ' + item.name + '?')) return;
    this.api
      .delete(item.id)
      .subscribe({
        next: () => this.load(),
        error: () => (this.error = 'Could not delete language.'),
      });
  }
}
