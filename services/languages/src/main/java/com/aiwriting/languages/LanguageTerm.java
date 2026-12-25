package com.aiwriting.languages;

import java.util.ArrayList;
import java.util.List;
import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.annotations.Document;

@Document(indexName = "language-terms")
public class LanguageTerm {
    @Id
    private String id;
    private String languageId;
    private List<String> synonym = new ArrayList<>();
    private List<String> examples = new ArrayList<>();
    private String meaning;

    public LanguageTerm() {}

    public LanguageTerm(String id, String languageId, List<String> synonym,
                        List<String> examples, String meaning) {
        this.id = id;
        this.languageId = languageId;
        this.synonym = synonym == null ? new ArrayList<>() : synonym;
        this.examples = examples == null ? new ArrayList<>() : examples;
        this.meaning = meaning;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getLanguageId() { return languageId; }
    public void setLanguageId(String languageId) { this.languageId = languageId; }
    public List<String> getSynonym() { return synonym; }
    public void setSynonym(List<String> synonym) { this.synonym = synonym == null ? new ArrayList<>() : synonym; }
    public List<String> getExamples() { return examples; }
    public void setExamples(List<String> examples) { this.examples = examples == null ? new ArrayList<>() : examples; }
    public String getMeaning() { return meaning; }
    public void setMeaning(String meaning) { this.meaning = meaning; }
}
