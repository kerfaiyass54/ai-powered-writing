package com.aiwriting.performance;

import java.time.Instant;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("performance_events")
public class PerformanceEvent {

    @Id
    private String id;

    private String operation;
    private long durationMs;
    private Instant recordedAt;

    public PerformanceEvent() {
    }

    public PerformanceEvent(String operation, long durationMs) {
        this.operation = operation;
        this.durationMs = durationMs;
        this.recordedAt = Instant.now();
    }

    public String getId() {
        return id;
    }

    public String getOperation() {
        return operation;
    }

    public long getDurationMs() {
        return durationMs;
    }

    public Instant getRecordedAt() {
        return recordedAt;
    }
}
