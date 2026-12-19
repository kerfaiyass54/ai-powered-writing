package com.aiwriting.languages;
import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.annotations.Document;
@Document(indexName = "languages")
public class Language {
    @Id private String id;
    private String code;
    private String name;
    public Language() {}
    public Language(String id, String code, String name) { this.id=id; this.code=code; this.name=name; }
    public String getId(){return id;}
    public String getCode(){return code;}
    public String getName(){return name;}
}
