package com.aiwriting.users;

import static com.aiwriting.users.UserDtos.*;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  private final UserService users;
  private final JwtService jwt;

  public AuthController(UserService users, JwtService jwt) {
    this.users = users;
    this.jwt = jwt;
  }

  @PostMapping("/register")
  @ResponseStatus(HttpStatus.CREATED)
  public AuthResponse register(@Valid @RequestBody RegisterRequest r) {
    return response(users.register(r.name(), r.email(), r.password()));
  }

  @PostMapping("/login")
  public AuthResponse login(@Valid @RequestBody LoginRequest r) {
    return response(users.authenticate(r.email(), r.password()));
  }

  private AuthResponse response(User u) {
    return new AuthResponse(
        jwt.createAccessToken(u), "Bearer", jwt.getExpirationSeconds(), UserResponse.from(u));
  }
}
