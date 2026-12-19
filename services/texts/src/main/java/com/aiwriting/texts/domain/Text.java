package com.aiwriting.texts.domain;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "text_documents")
public class Text {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false, length = 180)
    private String title;

    @Column(length = 2000)
    private String description;

    @NotBlank
    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @NotNull
    @Column(name = "creator_id", nullable = false)
    private Long creatorId;

    @Column(nullable = false, updatable = false)
    private Instant date;

    protected Text() {}

    public Text(String title, String description, String content, Long creatorId) {
        this.title = title;
        this.description = description;
        this.content = content;
        this.creatorId = creatorId;
    }

    @PrePersist
    void assignDate() {
        if (date == null) date = Instant.now();
    }

    public void update(String title, String description, String content) {
        this.title = title;
        this.description = description;
        this.content = content;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getContent() { return content; }
    public Long getCreatorId() { return creatorId; }
    public Instant getDate() { return date; }
}
