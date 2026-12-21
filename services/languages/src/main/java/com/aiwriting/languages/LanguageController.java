package com.aiwriting.languages;

import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/languages")
public class LanguageController {
    private final LanguageRepository repository;

    public LanguageController(LanguageRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @Cacheable("languages")
    public List<Language> list() {
        return (List<Language>) repository.findAll();
    }

    @GetMapping("/{id}")
    @Cacheable(value = "languages", key = "'id:' + #id")
    public ResponseEntity<Language> get(@PathVariable String id) {
        return repository.findById(id).map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/search")
    @Cacheable(value = "languages", key = "'search:' + #name.toLowerCase()")
    public List<Language> search(@RequestParam String name) {
        return repository.findByNameContaining(name);
    }

    @PostMapping
    @CacheEvict(value = "languages", allEntries = true)
    public ResponseEntity<?> create(@RequestBody Language language) {
        if (language.getName() == null || language.getName().isBlank()
                || language.getCode() == null || language.getCode().isBlank()
                || language.getCountry() == null || language.getCountry().isBlank()) {
            return ResponseEntity.badRequest().body("code, name and country are required");
        }
        if (language.getId() == null || language.getId().isBlank()) {
            language.setId(UUID.randomUUID().toString());
        }
        if (repository.existsById(language.getId())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Language id already exists");
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(repository.save(language));
    }

    @PutMapping("/{id}")
    @CacheEvict(value = "languages", allEntries = true)
    public ResponseEntity<?> update(@PathVariable String id, @RequestBody Language input) {
        if (input.getName() == null || input.getName().isBlank()
                || input.getCode() == null || input.getCode().isBlank()
                || input.getCountry() == null || input.getCountry().isBlank()) {
            return ResponseEntity.badRequest().body("code, name and country are required");
        }
        return repository.findById(id).map(existing -> {
            existing.setCode(input.getCode());
            existing.setName(input.getName());
            existing.setCountry(input.getCountry());
            return ResponseEntity.ok(repository.save(existing));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @CacheEvict(value = "languages", allEntries = true)
    public ResponseEntity<Void> delete(@PathVariable String id) {
        if (!repository.existsById(id)) return ResponseEntity.notFound().build();
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
