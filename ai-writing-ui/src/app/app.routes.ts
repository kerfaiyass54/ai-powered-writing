import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'components',
    loadComponent: () =>
      import('./pages/component-showcase/component-showcase').then((m) => m.ComponentShowcase),
  },
  { path: '', pathMatch: 'full', redirectTo: 'components' },
  { path: '**', redirectTo: 'components' },
];
