import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
export interface TranslationLanguage {
  id: string;
  code: string;
  name: string;
  country: string;
}
export interface TranslationResult {
  translatedText: string;
  notes: string[];
  sourceLanguageId: string;
  targetLanguageId: string;
  referencesUsed: number;
  termsUsed: number;
  historyId: string | null;
}
@Injectable({ providedIn: 'root' })
export class TranslationApi {
  private http = inject(HttpClient);
  private languageBase = 'http://localhost:8081/api/languages';
  private agentBase = 'http://localhost:8000';
  languages(): Observable<TranslationLanguage[]> {
    return this.http.get<TranslationLanguage[]>(this.languageBase);
  }
  translate(input: {
    text: string;
    sourceLanguageId: string;
    targetLanguageId: string;
    tone: string;
    userId: string;
  }): Observable<TranslationResult> {
    return this.http.post<TranslationResult>(this.agentBase + '/translate', input);
  }
}
