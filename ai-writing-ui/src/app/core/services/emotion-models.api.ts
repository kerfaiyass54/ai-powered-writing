import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
export interface EmotionDataset {
  id: string;
  name: string;
  status: string;
  labels: string[];
  splits?: Record<string, number>;
  source: string;
  paper: string;
}
export interface TrainingJob {
  id: string;
  algorithm: string;
  datasetId: string;
  status: string;
  modelId?: string;
  validationMetrics?: Record<string, number>;
  testMetrics?: Record<string, number>;
  error?: string;
  createdAt: string;
}
export interface EmotionModel {
  id: string;
  name: string;
  algorithm: string;
  status: string;
  validationMetrics: Record<string, number>;
  testMetrics?: Record<string, number>;
  createdAt: string;
}
@Injectable({ providedIn: 'root' })
export class EmotionModelsApi {
  private readonly http = inject(HttpClient);
  private readonly base = 'http://localhost:8003/api/v1/emotion-models';
  datasets(): Observable<{ items: EmotionDataset[] }> {
    return this.http.get<{ items: EmotionDataset[] }>(this.base + '/datasets');
  }
  importGoEmotions(): Observable<{ status: string; splits: Record<string, number> }> {
    return this.http.post<{ status: string; splits: Record<string, number> }>(
      this.base + '/datasets/goemotions/import',
      {},
    );
  }
  jobs(): Observable<{ items: TrainingJob[] }> {
    return this.http.get<{ items: TrainingJob[] }>(this.base + '/training-jobs');
  }
  train(algorithm: string): Observable<TrainingJob> {
    return this.http.post<TrainingJob>(this.base + '/training-jobs', { algorithm });
  }
  models(): Observable<{
    items: EmotionModel[];
    activeModelId?: string;
    finalTestModelId?: string;
  }> {
    return this.http.get<{
      items: EmotionModel[];
      activeModelId?: string;
      finalTestModelId?: string;
    }>(this.base + '/models');
  }
  evaluateTest(
    modelId: string,
  ): Observable<{ metrics: Record<string, number>; evaluatedAt: string }> {
    return this.http.post<{ metrics: Record<string, number>; evaluatedAt: string }>(
      this.base + '/models/' + encodeURIComponent(modelId) + '/evaluate-test',
      {},
    );
  }
  activate(modelId: string): Observable<{ status: string }> {
    return this.http.post<{ status: string }>(
      this.base + '/models/' + encodeURIComponent(modelId) + '/activate',
      {},
    );
  }
}
