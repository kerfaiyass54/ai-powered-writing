package com.aiwriting.users;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(
    name = "users",
    indexes = @Index(name = "idx_users_email", columnList = "email", unique = true)
)
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, length = 320, unique = true)
    private String email;

    @Column(name = "password_hashed", nullable = false, length = 100)
    private String passwordHashed;

    @Column(name = "date_created", nullable = false, updatable = false)
    private Instant dateCreated;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private UserRole role = UserRole.USER;

    protected User() {
    }

    public User(String name, String email, String passwordHashed, UserRole role) {
        this.name = name;
        this.email = email;
        this.passwordHashed = passwordHashed;
        this.role = role == null ? UserRole.USER : role;
    }

    @PrePersist
    void onCreate() {
        if (dateCreated == null) {
            dateCreated = Instant.now();
        }
        if (role == null) {
            role = UserRole.USER;
        }
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getPasswordHashed() {
        return passwordHashed;
    }

    public Instant getDateCreated() {
        return dateCreated;
    }

    public UserRole getRole() {
        return role;
    }

    public void updateProfile(String name, String email) {
        this.name = name;
        this.email = email;
    }

    public void changePassword(String hash) {
        this.passwordHashed = hash;
    }
}
