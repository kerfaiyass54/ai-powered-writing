import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
export interface Sentiment {
  id: string;
  name: string;
  description: string;
}
export interface SentimentPage {
  items: Sentiment[];
  page: number;
  size: number;
  total: number;
  pages: number;
}
export interface SentimentSuggestion {
  name: string;
  description: string;
  evidence: string;
  alreadyExists: boolean;
}
@Injectable({ providedIn: 'root' })
export class SentimentsApi {
  private http = inject(HttpClient);
  private base = 'http://localhost:8003/api/v1/sentiments';
  list(page = 1, size = 10, q = ''): Observable<SentimentPage> {
    const params = new HttpParams().set('page', page).set('size', size).set('q', q);
    return this.http.get<SentimentPage>(this.base, { params });
  }
  create(input: Pick<Sentiment, 'name' | 'description'>): Observable<Sentiment> {
    return this.http.post<Sentiment>(this.base, input);
  }
  update(id: string, input: Pick<Sentiment, 'name' | 'description'>): Observable<Sentiment> {
    return this.http.put<Sentiment>(this.base + '/' + encodeURIComponent(id), input);
  }
  delete(id: string): Observable<void> {
    return this.http.delete<void>(this.base + '/' + encodeURIComponent(id));
  }
  suggest(
    file: File | null,
    guidance = '',
    example = '',
  ): Observable<{ suggestions: SentimentSuggestion[]; retrievedPassages: number }> {
    const body = new FormData();
    if (file) body.append('file', file);
    body.append('guidance', guidance);
    body.append('example', example);
    return this.http.post<{ suggestions: SentimentSuggestion[]; retrievedPassages: number }>(
      this.base + '/suggest',
      body,
    );
  }
}
