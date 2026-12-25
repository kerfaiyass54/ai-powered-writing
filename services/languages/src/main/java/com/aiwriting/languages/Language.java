package com.aiwriting.languages;

import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.annotations.Document;

@Document(indexName = "languages")
public class Language {
  @Id private String id;
  private String code;
  private String name;
  private String country;

  public Language() {}

  public Language(String id, String code, String name, String country) {
    this.id = id;
    this.code = code;
    this.name = name;
    this.country = country;
  }

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }

  public String getCode() {
    return code;
  }

  public void setCode(String code) {
    this.code = code;
  }

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

  public String getCountry() {
    return country;
  }

  public void setCountry(String country) {
    this.country = country;
  }
}
