package com.aiwriting.users;
import java.time.Instant;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
public final class UserDtos { private UserDtos(){}
 public record RegisterRequest(@NotBlank @Size(max=120) String name,@NotBlank @Email @Size(max=320) String email,@NotBlank @Size(min=12,max=72) String password){}
 public record LoginRequest(@NotBlank @Email @Size(max=320) String email,@NotBlank @Size(max=72) String password){}
 public record UpdateUserRequest(@NotBlank @Size(max=120) String name,@NotBlank @Email @Size(max=320) String email){}
 public record ChangePasswordRequest(@NotBlank @Size(min=12,max=72) String currentPassword,@NotBlank @Size(min=12,max=72) String newPassword){}
 public record UserResponse(Long id,String name,String email,Instant dateCreated,UserRole role){static UserResponse from(User u){return new UserResponse(u.getId(),u.getName(),u.getEmail(),u.getDateCreated(),u.getRole());}}
 public record AuthResponse(String accessToken,String tokenType,long expiresIn,UserResponse user){}
}
