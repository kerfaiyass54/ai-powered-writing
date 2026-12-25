package com.aiwriting.languages;

import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/terms")
public class LanguageTermController {
    private final LanguageTermRepository repository;
    private final LanguageRepository languages;

    public LanguageTermController(LanguageTermRepository repository, LanguageRepository languages) {
        this.repository = repository;
        this.languages = languages;
    }

    @GetMapping
    @Cacheable(value = "language-terms", key = "#languageId == null ? 'all' : #languageId")
    public List<LanguageTerm> list(@RequestParam(required = false) String languageId) {
        return languageId == null || languageId.isBlank()
            ? (List<LanguageTerm>) repository.findAll()
            : repository.findByLanguageId(languageId);
    }

    @GetMapping("/{id}")
    @Cacheable(value = "language-terms", key = "'id:' + #id")
    public ResponseEntity<LanguageTerm> get(@PathVariable String id) {
        return repository.findById(id).map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/lookup")
    @Cacheable(value = "language-terms", key = "'lookup:' + #languageId + ':' + #word.toLowerCase()")
    public ResponseEntity<?> lookup(@RequestParam String languageId, @RequestParam String word) {
        if (word.isBlank()) return ResponseEntity.badRequest().body("word is required");
        List<LanguageTerm> matches = repository.findByLanguageIdAndMeaningContaining(languageId, word);
        if (matches.isEmpty()) {
            matches = repository.findByLanguageId(languageId).stream()
                .filter(term -> term.getSynonym().stream().anyMatch(s -> s.equalsIgnoreCase(word)))
                .toList();
        }
        return ResponseEntity.ok(matches);
    }

    @PostMapping
    @CacheEvict(value = "language-terms", allEntries = true)
    public ResponseEntity<?> create(@RequestBody LanguageTerm term) {
        if (term.getLanguageId() == null || term.getLanguageId().isBlank()
                || term.getMeaning() == null || term.getMeaning().isBlank()) {
            return ResponseEntity.badRequest().body("languageId and meaning are required");
        }
        if (!languages.existsById(term.getLanguageId())) {
            return ResponseEntity.badRequest().body("Unknown languageId");
        }
        if (term.getId() == null || term.getId().isBlank()) term.setId(UUID.randomUUID().toString());
        if (repository.existsById(term.getId())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Term id already exists");
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(repository.save(term));
    }

    @PutMapping("/{id}")
    @CacheEvict(value = "language-terms", allEntries = true)
    public ResponseEntity<?> update(@PathVariable String id, @RequestBody LanguageTerm input) {
        if (input.getLanguageId() == null || input.getLanguageId().isBlank()
                || input.getMeaning() == null || input.getMeaning().isBlank()) {
            return ResponseEntity.badRequest().body("languageId and meaning are required");
        }
        if (!languages.existsById(input.getLanguageId())) {
            return ResponseEntity.badRequest().body("Unknown languageId");
        }
        return repository.findById(id).map(existing -> {
            existing.setLanguageId(input.getLanguageId());
            existing.setMeaning(input.getMeaning());
            existing.setSynonym(input.getSynonym());
            existing.setExamples(input.getExamples());
            return ResponseEntity.ok(repository.save(existing));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @CacheEvict(value = "language-terms", allEntries = true)
    public ResponseEntity<Void> delete(@PathVariable String id) {
        if (!repository.existsById(id)) return ResponseEntity.notFound().build();
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
