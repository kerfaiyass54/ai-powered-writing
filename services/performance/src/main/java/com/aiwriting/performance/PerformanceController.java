package com.aiwriting.performance;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/performance/events")
public class PerformanceController {

    private final PerformanceEventRepository repository;

    public PerformanceController(PerformanceEventRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @Cacheable("recent-performance-events")
    public List<PerformanceEvent> recent() {
        return repository.findTop100ByOrderByRecordedAtDesc();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @CacheEvict(value = "recent-performance-events", allEntries = true)
    public PerformanceEvent record(@Valid @RequestBody EventRequest request) {
        return repository.save(
            new PerformanceEvent(request.operation(), request.durationMs())
        );
    }

    public record EventRequest(
        @NotBlank String operation,
        @PositiveOrZero long durationMs
    ) {
    }
}
