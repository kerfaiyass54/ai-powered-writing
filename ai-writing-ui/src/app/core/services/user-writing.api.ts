import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface UserText {
  id: string;
  title: string;
  description: string | null;
  content: string;
  creatorId: string;
  date: string;
}
export interface UserDraft {
  id: string;
  creatorId: string;
  content: string;
  date: string;
}
export interface UserPage<T> {
  items: T[];
  page: number;
  size: number;
  total: number;
  pages: number;
}
export interface GrammarMistake {
  original: string;
  suggestion: string;
  explanation: string;
  category: string;
  start: number;
  end: number;
  source?: string;
}
export interface GrammarCorrections {
  text_id: string;
  results: Array<{
    request_id: string;
    language_id?: string;
    mistakes: GrammarMistake[];
    mistake_count: number;
    language_mistakes?: GrammarMistake[];
    language_mistake_count?: number;
    all_mistakes?: GrammarMistake[];
    all_mistake_count?: number;
    status: string;
    processed_at: string;
  }>;
}
export interface EmotionAnalysisResult {
  id: string;
  modelId: string;
  predictions: Array<{ emotion: string; score: number }>;
  agentUsed: boolean;
  agentConclusion: string;
  usedCorrectedContent: boolean;
  date: string;
}
export interface UserTextInput {
  title: string;
  description: string | null;
  content: string;
  creatorId: string;
}

@Injectable({ providedIn: 'root' })
export class UserWritingApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8003/api/v1';

  createText(payload: UserTextInput): Observable<UserText> {
    return this.http.post<UserText>(`${this.baseUrl}/texts`, payload);
  }
  createDraft(payload: { creatorId: string; content: string }): Observable<UserDraft> {
    return this.http.post<UserDraft>(`${this.baseUrl}/drafts`, payload);
  }
  requestCorrections(
    textId: string,
    languageId = '',
  ): Observable<{ request_id: string; status: string }> {
    const params = languageId.trim()
      ? new HttpParams().set('languageId', languageId.trim())
      : undefined;
    return this.http.post<{ request_id: string; status: string }>(
      `${this.baseUrl}/texts/${encodeURIComponent(textId)}/corrections`,
      {},
      { params },
    );
  }
  getCorrections(textId: string): Observable<GrammarCorrections> {
    return this.http.get<GrammarCorrections>(
      `http://localhost:8004/api/v1/corrections/${encodeURIComponent(textId)}`,
    );
  }
  analyzeTextEmotions(textId: string, correctedContent = ''): Observable<EmotionAnalysisResult> {
    return this.http.post<EmotionAnalysisResult>(
      `${this.baseUrl}/texts/${encodeURIComponent(textId)}/emotion-analysis`,
      { correctedContent: correctedContent.trim() || null },
    );
  }
  listTexts(creatorId: string, page: number, size: number): Observable<UserPage<UserText>> {
    const params = new HttpParams().set('creatorId', creatorId).set('page', page).set('size', size);
    return this.http.get<UserPage<UserText>>(`${this.baseUrl}/texts`, { params });
  }
  listDrafts(creatorId: string, page: number, size: number): Observable<UserPage<UserDraft>> {
    const params = new HttpParams().set('creatorId', creatorId).set('page', page).set('size', size);
    return this.http.get<UserPage<UserDraft>>(`${this.baseUrl}/drafts`, { params });
  }
}
