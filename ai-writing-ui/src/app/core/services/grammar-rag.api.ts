import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { GrammarRule, GrammarRuleInput } from './grammar-rules.api';

export type RagStatus =
  | 'queued'
  | 'extracting'
  | 'chunking'
  | 'indexing'
  | 'retrieving'
  | 'reranking'
  | 'extracting_rules'
  | 'completed'
  | 'failed'
  | 'cancelled';
export interface RagCandidate {
  title: string;
  description: string;
  level: 'beginner' | 'medium' | 'advanced' | 'pro';
  confidence: number;
  evidence: string;
  source_pages: number[];
}
export interface RagJob {
  id: string;
  filename: string;
  content_type: string;
  status: RagStatus;
  progress: number;
  current_step: string;
  error?: string | null;
  rules: RagCandidate[];
  warnings: string[];
}
export interface RagOptions {
  chunk_size: number;
  chunk_overlap: number;
  top_k: number;
  rerank_top_n: number;
  use_reranking: boolean;
  retrieval_mode: 'hybrid' | 'keyword';
  language: string;
}
@Injectable({ providedIn: 'root' })
export class GrammarRagApi {
  private readonly http = inject(HttpClient);
  private readonly base = 'http://localhost:8004/api/v1/grammar-rag';
  upload(file: File, options: RagOptions): Observable<RagJob> {
    const body = new FormData();
    body.append('file', file);
    body.append('options', JSON.stringify(options));
    return this.http.post<RagJob>(this.base + '/jobs', body);
  }
  get(id: string): Observable<RagJob> {
    return this.http.get<RagJob>(this.base + '/jobs/' + encodeURIComponent(id));
  }
  cancel(id: string): Observable<{ id: string; status: string }> {
    return this.http.post<{ id: string; status: string }>(
      this.base + '/jobs/' + encodeURIComponent(id) + '/cancel',
      {},
    );
  }
}
