package com.aiwriting.users;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.*;

@Configuration
public class AdminBootstrap {
  @Bean
  ApplicationRunner bootstrapAdmin(
      UserService users,
      @Value("${security.bootstrap-admin.name:}") String name,
      @Value("${security.bootstrap-admin.email:}") String email,
      @Value("${security.bootstrap-admin.password:}") String password) {
    return args -> {
      if (name.isBlank() || email.isBlank() || password.isBlank()) return;
      if (password.length() < 12 || password.length() > 72)
        throw new IllegalStateException(
            "Bootstrap admin password must be between 12 and 72 characters");
      users.createAdminIfConfigured(name, email, password);
    };
  }
}
