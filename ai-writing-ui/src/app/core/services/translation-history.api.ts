import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
export interface TranslationRecord {
  id: string;
  userId: string;
  sourceLanguageId: string;
  targetLanguageId: string;
  sourceText: string;
  translatedText: string;
  notes: string[];
  createdAt: string;
  updatedAt?: string;
}
export type TranslationRecordInput = Omit<TranslationRecord, 'id' | 'createdAt' | 'updatedAt'>;
@Injectable({ providedIn: 'root' })
export class TranslationHistoryApi {
  private http = inject(HttpClient);
  private base = 'http://localhost:8000/translations';
  list(userId: string): Observable<{ items: TranslationRecord[]; total: number }> {
    return this.http.get<{ items: TranslationRecord[]; total: number }>(this.base, {
      params: new HttpParams().set('userId', userId),
    });
  }
  create(v: TranslationRecordInput): Observable<TranslationRecord> {
    return this.http.post<TranslationRecord>(this.base, v);
  }
  update(id: string, v: TranslationRecordInput): Observable<TranslationRecord> {
    return this.http.put<TranslationRecord>(this.base + '/' + encodeURIComponent(id), v);
  }
  delete(id: string, userId: string): Observable<void> {
    return this.http.delete<void>(this.base + '/' + encodeURIComponent(id), { params: { userId } });
  }
}
