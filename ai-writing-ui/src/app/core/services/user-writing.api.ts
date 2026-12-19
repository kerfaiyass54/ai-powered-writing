import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface UserText {
  id: string; title: string; description: string | null; content: string; creatorId: string; date: string;
}
export interface UserDraft {
  id: string; creatorId: string; content: string; date: string;
}
export interface UserPage<T> {
  items: T[]; page: number; size: number; total: number; pages: number;
}
export interface UserTextInput {
  title: string; description: string | null; content: string; creatorId: string;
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
  listTexts(creatorId: string, page: number, size: number): Observable<UserPage<UserText>> {
    const params = new HttpParams().set('creatorId', creatorId).set('page', page).set('size', size);
    return this.http.get<UserPage<UserText>>(`${this.baseUrl}/texts`, { params });
  }
  listDrafts(creatorId: string, page: number, size: number): Observable<UserPage<UserDraft>> {
    const params = new HttpParams().set('creatorId', creatorId).set('page', page).set('size', size);
    return this.http.get<UserPage<UserDraft>>(`${this.baseUrl}/drafts`, { params });
  }
}
