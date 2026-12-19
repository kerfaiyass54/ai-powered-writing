package com.aiwriting.performance;
import java.util.List;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/performance/events")
public class PerformanceController {
    private final PerformanceEventRepository repository;
    public PerformanceController(PerformanceEventRepository repository) { this.repository=repository; }
    @GetMapping public List<PerformanceEvent> recent() {
        return repository.findTop100ByOrderByRecordedAtDesc();
    }
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public PerformanceEvent record(@Valid @RequestBody EventRequest request) {
        return repository.save(new PerformanceEvent(request.operation(), request.durationMs()));
    }
    public record EventRequest(@NotBlank String operation, @PositiveOrZero long durationMs) {}
}
