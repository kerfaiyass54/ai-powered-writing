package com.aiwriting.performance;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;
public interface PerformanceEventRepository extends MongoRepository<PerformanceEvent, String> {
    List<PerformanceEvent> findTop100ByOrderByRecordedAtDesc();
}
