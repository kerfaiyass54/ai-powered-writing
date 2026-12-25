package com.aiwriting.users;

import java.time.Instant;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
  private final JwtEncoder encoder;
  private final long expiry;

  public JwtService(
      JwtEncoder encoder, @Value("${security.jwt.expiration-seconds:900}") long expiry) {
    this.encoder = encoder;
    this.expiry = expiry;
  }

  public String createAccessToken(User user) {
    Instant now = Instant.now();
    JwtClaimsSet claims =
        JwtClaimsSet.builder()
            .issuer("ai-powered-writing-users")
            .issuedAt(now)
            .expiresAt(now.plusSeconds(expiry))
            .subject(user.getId().toString())
            .claim("email", user.getEmail())
            .claim("roles", List.of(user.getRole().name()))
            .build();
    return encoder
        .encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
        .getTokenValue();
  }

  public long getExpirationSeconds() {
    return expiry;
  }
}
