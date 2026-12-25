package com.aiwriting.languages;

import java.util.List;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;

public interface LanguageTermRepository extends ElasticsearchRepository<LanguageTerm, String> {
    List<LanguageTerm> findByLanguageId(String languageId);
    List<LanguageTerm> findByLanguageIdAndMeaningContaining(String languageId, String meaning);
}
