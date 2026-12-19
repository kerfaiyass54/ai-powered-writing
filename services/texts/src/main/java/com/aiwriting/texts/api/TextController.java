package com.aiwriting.texts.api;

import java.util.List;

import com.aiwriting.texts.domain.Text;
import com.aiwriting.texts.domain.TextRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.server.ResponseStatusException;

@RestController
@Validated
@RequestMapping("/api/texts")
public class TextController {
    private final TextRepository texts;

    public TextController(TextRepository texts) {
        this.texts = texts;
    }

    @GetMapping
    public List<Text> list(@RequestParam(required = false) Long creatorId) {
        return creatorId == null ? texts.findAll() : texts.findByCreatorIdOrderByDateDesc(creatorId);
    }

    @GetMapping("/{id}")
    public Text get(@PathVariable Long id) {
        return findText(id);
    }

    @GetMapping("/search")
    public List<Text> search(@RequestParam @NotBlank String q) {
        return texts.findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCaseOrContentContainingIgnoreCase(q, q, q);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Text create(@Valid @RequestBody CreateText request) {
        return texts.save(new Text(request.title(), request.description(),
                request.content(), request.creatorId()));
    }

    @PutMapping("/{id}")
    public Text update(@PathVariable Long id, @Valid @RequestBody UpdateText request) {
        Text text = findText(id);
        text.update(request.title(), request.description(), request.content());
        return texts.save(text);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        texts.delete(findText(id));
    }

    private Text findText(Long id) {
        return texts.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Text not found"));
    }

    public record CreateText(
            @NotBlank String title,
            String description,
            @NotBlank String content,
            @NotNull Long creatorId) {}

    public record UpdateText(
            @NotBlank String title,
            String description,
            @NotBlank String content) {}
}
