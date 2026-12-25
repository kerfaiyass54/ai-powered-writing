package com.aiwriting.users;

import java.time.Instant;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class UserDtos {

    private UserDtos() {
    }

    public record RegisterRequest(
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Email @Size(max = 320) String email,
        @NotBlank @Size(min = 12, max = 72) String password
    ) {
    }

    public record LoginRequest(
        @NotBlank @Email @Size(max = 320) String email,
        @NotBlank @Size(max = 72) String password
    ) {
    }

    public record UpdateUserRequest(
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Email @Size(max = 320) String email
    ) {
    }

    public record ChangePasswordRequest(
        @NotBlank @Size(min = 12, max = 72) String currentPassword,
        @NotBlank @Size(min = 12, max = 72) String newPassword
    ) {
    }

    public record UserResponse(
        Long id,
        String name,
        String email,
        Instant dateCreated,
        UserRole role
    ) {
        static UserResponse from(User user) {
            return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getDateCreated(),
                user.getRole()
            );
        }
    }

    public record AuthResponse(
        String accessToken,
        String tokenType,
        long expiresIn,
        UserResponse user
    ) {
    }
}
