import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'user',
    loadComponent: () => import('./pages/user-features/user-features').then((m) => m.UserFeatures),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./pages/user-features/user-home/user-home').then((m) => m.UserHome),
      },
      {
        path: 'translate',
        loadComponent: () =>
          import('./pages/user-features/user-translate/user-translate').then(
            (m) => m.UserTranslate,
          ),
      },
      {
        path: 'word-lookup',
        loadComponent: () =>
          import('./pages/user-features/user-word-lookup/user-word-lookup').then(
            (m) => m.UserWordLookup,
          ),
      },
      {
        path: 'editor',
        loadComponent: () =>
          import('./pages/user-features/user-editor/user-editor').then((m) => m.UserEditor),
      },
      {
        path: 'translations',
        loadComponent: () =>
          import('./pages/user-features/user-translation-history/user-translation-history').then(
            (m) => m.UserTranslationHistory,
          ),
      },
      {
        path: 'history',
        loadComponent: () =>
          import('./pages/user-features/user-history/user-history').then(
            (m) => m.UserHistory,
          ),
      },
    ],
  },
  {
    path: 'admin',
    loadComponent: () =>
      import('./pages/admin-features/admin-features').then((m) => m.AdminFeatures),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./pages/admin-features/admin-home').then((m) => m.AdminHome),
      },
      {
        path: 'users',
        loadComponent: () => import('./pages/admin-features/admin-users').then((m) => m.AdminUsers),
      },
      {
        path: 'content',
        loadComponent: () =>
          import('./pages/admin-features/admin-content').then((m) => m.AdminContent),
      },
      {
        path: 'texts',
        loadComponent: () => import('./pages/admin-features/admin-texts').then((m) => m.AdminTexts),
      },
      {
        path: 'texts/new',
        loadComponent: () =>
          import('./pages/admin-features/admin-text-create').then((m) => m.AdminTextCreate),
      },
      {
        path: 'texts/:id',
        loadComponent: () =>
          import('./pages/admin-features/admin-text-detail').then((m) => m.AdminTextDetail),
      },
      {
        path: 'language-rag',
        loadComponent: () =>
          import('./pages/admin-features/admin-language-rag').then((m) => m.AdminLanguageRag),
      },
      {
        path: 'language-terms',
        loadComponent: () =>
          import('./pages/admin-features/admin-language-terms').then((m) => m.AdminLanguageTerms),
      },
      {
        path: 'languages',
        loadComponent: () =>
          import('./pages/admin-features/admin-languages').then((m) => m.AdminLanguages),
      },
      {
        path: 'sentiments',
        loadComponent: () =>
          import('./pages/admin-features/admin-sentiments').then((m) => m.AdminSentiments),
      },
      {
        path: 'emotion-models',
        loadComponent: () =>
          import('./pages/admin-features/admin-emotion-models').then((m) => m.AdminEmotionModels),
      },
      {
        path: 'grammar-rules',
        loadComponent: () =>
          import('./pages/admin-features/admin-grammar-rules').then((m) => m.AdminGrammarRules),
      },
      {
        path: 'grammar-rag',
        loadComponent: () =>
          import('./pages/admin-features/admin-grammar-rag').then((m) => m.AdminGrammarRag),
      },
    ],
  },
  {
    path: 'components',
    loadComponent: () =>
      import('./pages/component-showcase/component-showcase').then((m) => m.ComponentShowcase),
  },
  { path: '', pathMatch: 'full', redirectTo: 'user' },
  { path: '**', redirectTo: 'user' },
];
