import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

document.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  const dismiss = target.closest<HTMLElement>('[data-bs-dismiss="dialog"]');
  if (dismiss) {
    dismiss.closest('dialog')?.close();
    return;
  }

  const trigger = target.closest<HTMLElement>('[data-bs-toggle="dialog"][data-bs-target]');
  const selector = trigger?.getAttribute('data-bs-target');
  if (!selector) return;

  try {
    document.querySelector<HTMLDialogElement>(selector)?.showModal();
  } catch {
    // Ignore invalid selectors and dialogs that are already open.
  }
});

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
