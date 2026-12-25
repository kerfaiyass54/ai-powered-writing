import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface TextRecord {
  id: string;
  title: string;
  description: string | null;
  content: string;
  creatorId: string;
  date: string;
}
export interface TextPage {
  items: TextRecord[];
  page: number;
  size: number;
  total: number;
  pages: number;
}
export interface TextInput {
  title: string;
  description: string | null;
  content: string;
  creatorId: string;
}
export interface CsvPreviewItem {
  lineNumber: number;
  valid: boolean;
  text: TextInput | null;
  attributes: Record<string, unknown>;
  errors: Array<{ field: string; message: string }>;
}
export interface CsvPreview {
  filename: string;
  totalRows: number;
  validRows: number;
  invalidRows: number;
  items: CsvPreviewItem[];
}

@Injectable({ providedIn: 'root' })
export class TextsApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8003/api/v1';

  list(page = 1, size = 10): Observable<TextPage> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', 'date')
      .set('sortOrder', 'desc');
    return this.http.get<TextPage>(`${this.baseUrl}/texts`, { params });
  }
  get(id: string): Observable<TextRecord> {
    return this.http.get<TextRecord>(`${this.baseUrl}/texts/${encodeURIComponent(id)}`);
  }
  create(payload: TextInput): Observable<TextRecord> {
    return this.http.post<TextRecord>(`${this.baseUrl}/texts`, payload);
  }
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/texts/${encodeURIComponent(id)}`);
  }
  previewCsv(file: File, desiredAttributes = ''): Observable<CsvPreview> {
    const data = new FormData();
    data.append('file', file);
    if (desiredAttributes.trim()) data.append('desiredAttributes', desiredAttributes.trim());
    return this.http.post<CsvPreview>(`${this.baseUrl}/texts/import/csv/preview`, data);
  }
}
