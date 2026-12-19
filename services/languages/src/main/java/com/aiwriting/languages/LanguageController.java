package com.aiwriting.languages;
import java.util.List;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/languages")
public class LanguageController {
    private final LanguageRepository repository;
    public LanguageController(LanguageRepository repository) { this.repository=repository; }
    @GetMapping public List<Language> list() {
        return (List<Language>) repository.findAll();
    }
    @GetMapping("/search") public List<Language> search(@RequestParam String name) {
        return repository.findByNameContaining(name);
    }
    @PostMapping public Language save(@RequestBody Language language) { return repository.save(language); }
}
