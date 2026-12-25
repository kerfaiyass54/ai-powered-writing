import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
export interface LanguageOption {
  id: string;
  code: string;
  name: string;
  country: string;
}
export interface LanguageTerm {
  id: string;
  languageId: string;
  synonym: string[];
  examples: string[];
  meaning: string;
}
@Injectable({ providedIn: 'root' })
export class LanguageTermsApi {
  private http = inject(HttpClient);
  private base = 'http://localhost:8081/api';
  languages(): Observable<LanguageOption[]> {
    return this.http.get<LanguageOption[]>(this.base + '/languages');
  }
  list(languageId = ''): Observable<LanguageTerm[]> {
    const params = languageId ? new HttpParams().set('languageId', languageId) : undefined;
    return this.http.get<LanguageTerm[]>(this.base + '/terms', { params });
  }
  create(v: Omit<LanguageTerm, 'id'>): Observable<LanguageTerm> {
    return this.http.post<LanguageTerm>(this.base + '/terms', v);
  }
  update(id: string, v: Omit<LanguageTerm, 'id'>): Observable<LanguageTerm> {
    return this.http.put<LanguageTerm>(this.base + '/terms/' + encodeURIComponent(id), v);
  }
  delete(id: string): Observable<void> {
    return this.http.delete<void>(this.base + '/terms/' + encodeURIComponent(id));
  }
  lookup(languageId: string, word: string): Observable<LanguageTerm[]> {
    return this.http.get<LanguageTerm[]>(this.base + '/terms/lookup', {
      params: { languageId, word },
    });
  }
}
