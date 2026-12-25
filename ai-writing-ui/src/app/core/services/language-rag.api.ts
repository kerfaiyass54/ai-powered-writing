import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
export interface LanguageChoice {
  id: string;
  name: string;
  country: string;
  code: string;
}
export interface IndexedLanguageDocument {
  id: string;
  languageId: string;
  chunks: number;
}
export interface ExtractedLanguageTerms {
  documentId: string;
  saved: number;
  terms: Array<{ id: string; meaning: string; synonym: string[]; examples: string[] }>;
}
@Injectable({ providedIn: 'root' })
export class LanguageRagApi {
  private http = inject(HttpClient);
  private java = 'http://localhost:8081/api';
  private python = 'http://localhost:8000';
  languages(): Observable<LanguageChoice[]> {
    return this.http.get<LanguageChoice[]>(this.java + '/languages');
  }
  ingest(value: {
    languageId: string;
    title: string;
    source: string | null;
    text: string;
  }): Observable<IndexedLanguageDocument> {
    return this.http.post<IndexedLanguageDocument>(this.python + '/rag/documents', value);
  }
  extract(documentId: string, languageId: string): Observable<ExtractedLanguageTerms> {
    return this.http.post<ExtractedLanguageTerms>(
      this.python + '/rag/documents/' + encodeURIComponent(documentId) + '/extract-terms',
      { documentId, languageId, limit: 30 },
    );
  }
}
