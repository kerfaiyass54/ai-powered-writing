package com.aiwriting.texts.domain;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TextRepository extends JpaRepository<Text, Long> {
    List<Text> findByCreatorIdOrderByDateDesc(Long creatorId);
    List<Text> findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCaseOrContentContainingIgnoreCase(
            String title, String description, String content);
}
