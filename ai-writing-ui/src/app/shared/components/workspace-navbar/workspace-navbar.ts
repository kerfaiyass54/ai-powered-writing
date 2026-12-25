import { Component, computed, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

type WorkspaceMode = 'user' | 'admin';
type WorkspaceIcon =
  | 'overview'
  | 'editor'
  | 'documents'
  | 'users'
  | 'content'
  | 'texts'
  | 'rules'
  | 'sentiments'
  | 'language-terms'
  | 'languages';

interface WorkspaceLink {
  label: string;
  route: string;
  icon: WorkspaceIcon;
  exact?: boolean;
}

@Component({
  selector: 'app-workspace-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './workspace-navbar.html',
  styleUrl: './workspace-navbar.css',
})
export class WorkspaceNavbar {
  readonly mode = input<WorkspaceMode>('user');

  readonly links = computed<WorkspaceLink[]>(() =>
    this.mode() === 'admin'
      ? [
          { label: 'Overview', route: '/admin', icon: 'overview', exact: true },
          { label: 'Users', route: '/admin/users', icon: 'users' },
          { label: 'Content', route: '/admin/content', icon: 'content' },
          { label: 'Texts', route: '/admin/texts', icon: 'texts' },
          { label: 'Language RAG', route: '/admin/language-rag', icon: 'rules' },
          { label: 'Language terms', route: '/admin/language-terms', icon: 'rules' },
          { label: 'Languages', route: '/admin/languages', icon: 'rules' },
          { label: 'Sentiments', route: '/admin/sentiments', icon: 'sentiments' },
          { label: 'Emotion models', route: '/admin/emotion-models', icon: 'rules' },
          { label: 'Grammar rules', route: '/admin/grammar-rules', icon: 'rules' },
          { label: 'Grammar RAG', route: '/admin/grammar-rag', icon: 'rules' },
        ]
      : [
          { label: 'Overview', route: '/user', icon: 'overview', exact: true },
          { label: 'Translate', route: '/user/translate', icon: 'editor' },
          { label: 'Word lookup', route: '/user/word-lookup', icon: 'documents' },
          { label: 'Writing studio', route: '/user/editor', icon: 'editor' },
          { label: 'Translation history', route: '/user/translations', icon: 'documents' },
          { label: 'My documents', route: '/user/history', icon: 'documents' },
        ],
  );
}
