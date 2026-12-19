package com.aiwriting.languages;
import java.util.List;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;
public interface LanguageRepository extends ElasticsearchRepository<Language, String> {
    List<Language> findByNameContaining(String name);
}
