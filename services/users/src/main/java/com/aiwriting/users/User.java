package com.aiwriting.users;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

@Entity
@Table(name = "users")
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Email @NotBlank @Column(nullable = false, unique = true)
    private String email;
    @NotBlank @Column(nullable = false)
    private String displayName;

    protected User() {}
    public User(String email, String displayName) {
        this.email = email;
        this.displayName = displayName;
    }
    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getDisplayName() { return displayName; }
}
