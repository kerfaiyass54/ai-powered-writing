import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface Language {
  id: string;
  code: string;
  name: string;
  country: string;
}
@Injectable({ providedIn: 'root' })
export class LanguagesApi {
  private readonly http = inject(HttpClient);
  private readonly base = 'http://localhost:8081/api/languages';
  list(): Observable<Language[]> {
    return this.http.get<Language[]>(this.base);
  }
  get(id: string): Observable<Language> {
    return this.http.get<Language>(this.base + '/' + encodeURIComponent(id));
  }
  create(value: Omit<Language, 'id'>): Observable<Language> {
    return this.http.post<Language>(this.base, value);
  }
  update(id: string, value: Omit<Language, 'id'>): Observable<Language> {
    return this.http.put<Language>(this.base + '/' + encodeURIComponent(id), value);
  }
  delete(id: string): Observable<void> {
    return this.http.delete<void>(this.base + '/' + encodeURIComponent(id));
  }
}
