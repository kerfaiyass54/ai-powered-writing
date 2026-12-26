package com.aiwriting.gateway;

import java.net.URI;
import java.util.Set;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@RestController
public class ServiceProxyController {
  private static final Set<String> HOP_BY_HOP =
      Set.of(
          "connection",
          "keep-alive",
          "proxy-authenticate",
          "proxy-authorization",
          "te",
          "trailers",
          "transfer-encoding",
          "upgrade",
          "host",
          "content-length");
  private final WebClient client;
  private final String users;
  private final String languages;
  private final String performance;
  private final String text;
  private final String grammar;
  private final String keyboard;
  private final String guardrails;

  public ServiceProxyController(
      WebClient.Builder builder,
      @Value("${gateway.routes.users}") String users,
      @Value("${gateway.routes.languages}") String languages,
      @Value("${gateway.routes.performance}") String performance,
      @Value("${gateway.routes.text}") String text,
      @Value("${gateway.routes.grammar}") String grammar,
      @Value("${gateway.routes.keyboard}") String keyboard,\n      @Value("${gateway.routes.guardrails}") String guardrails) {
    this.client = builder.build();
    this.users = users;
    this.languages = languages;
    this.performance = performance;
    this.text = text;
    this.grammar = grammar;
    this.keyboard = keyboard;
    this.guardrails = guardrails;
  }

  @RequestMapping("/api/{service}/**")
  public Mono<ResponseEntity<byte[]>> proxy(ServerWebExchange exchange) {
    String path = exchange.getRequest().getURI().getRawPath();
    String service =
        exchange.getRequest().getPath().pathWithinApplication().elements().get(1).value();
    String base =
        switch (service) {
          case "users" -> users;
          case "languages" -> languages;
          case "performance" -> performance;
          case "text" -> text;
          case "grammar" -> grammar;
          case "keyboard" -> keyboard;
          case "guardrails" -> guardrails;
          default -> null;
        };
    if (base == null) return Mono.just(ResponseEntity.notFound().build());
    URI target =
        URI.create(
            base
                + path
                + (exchange.getRequest().getURI().getRawQuery() == null
                    ? ""
                    : "?" + exchange.getRequest().getURI().getRawQuery()));
    HttpMethod method = exchange.getRequest().getMethod();
    WebClient.RequestBodySpec request = client.method(method).uri(target);
    exchange
        .getRequest()
        .getHeaders()
        .forEach(
            (name, values) -> {
              if (!HOP_BY_HOP.contains(name.toLowerCase()))
                request.header(name, values.toArray(String[]::new));
            });
    Mono<byte[]> body =
        exchange
            .getRequest()
            .getBody()
            .reduce(
                new java.io.ByteArrayOutputStream(),
                (out, buffer) -> {
                  byte[] bytes = new byte[buffer.readableByteCount()];
                  buffer.read(bytes);
                  org.springframework.core.io.buffer.DataBufferUtils.release(buffer);
                  out.writeBytes(bytes);
                  return out;
                })
            .map(java.io.ByteArrayOutputStream::toByteArray)
            .defaultIfEmpty(new byte[0]);
    return body.flatMap(bytes -> request.bodyValue(bytes).retrieve().toEntity(byte[].class))
        .onErrorResume(
            org.springframework.web.reactive.function.client.WebClientResponseException.class,
            ex ->
                Mono.just(
                    ResponseEntity.status(ex.getStatusCode())
                        .headers(ex.getHeaders())
                        .body(ex.getResponseBodyAsByteArray())))
        .map(
            response -> {
              HttpHeaders headers = new HttpHeaders();
              response
                  .getHeaders()
                  .forEach(
                      (k, v) -> {
                        if (!HOP_BY_HOP.contains(k.toLowerCase())) headers.put(k, v);
                      });
              return ResponseEntity.status(response.getStatusCode())
                  .headers(headers)
                  .body(response.getBody());
            });
  }
}
