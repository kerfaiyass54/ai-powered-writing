import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export type GrammarLevel = 'beginner' | 'medium' | 'advanced' | 'pro';

export interface GrammarRule {
  id: string;
  title: string;
  description: string;
  level: GrammarLevel;
  createdAt: string;
  updatedAt: string;
}

export interface GrammarRulePage {
  items: GrammarRule[];
  page: number;
  size: number;
  total: number;
  pages: number;
}

export interface GrammarRuleInput {
  title: string;
  description: string;
  level: GrammarLevel;
}

@Injectable({ providedIn: 'root' })
export class GrammarRulesApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8004/api/v1/grammar-rules';

  list(options: {
    page: number;
    size: number;
    q: string;
    level: string;
    sortBy: string;
    sortOrder: string;
  }): Observable<GrammarRulePage> {
    let params = new HttpParams()
      .set('page', options.page)
      .set('size', options.size)
      .set('sortBy', options.sortBy)
      .set('sortOrder', options.sortOrder);
    if (options.q.trim()) params = params.set('q', options.q.trim());
    if (options.level) params = params.set('level', options.level);
    return this.http.get<GrammarRulePage>(this.baseUrl, { params });
  }

  create(payload: GrammarRuleInput): Observable<GrammarRule> {
    return this.http.post<GrammarRule>(this.baseUrl, payload);
  }

  update(id: string, payload: GrammarRuleInput): Observable<GrammarRule> {
    return this.http.put<GrammarRule>(`${this.baseUrl}/${encodeURIComponent(id)}`, payload);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${encodeURIComponent(id)}`);
  }
}
