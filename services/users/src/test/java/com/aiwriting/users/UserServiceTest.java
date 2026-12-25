package com.aiwriting.users;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {
    @Mock UserRepository users;
    private BCryptPasswordEncoder encoder;
    private UserService service;

    @BeforeEach void setUp() {
        encoder = new BCryptPasswordEncoder(12);
        service = new UserService(users, encoder);
    }

    @Test void registrationNormalizesEmailAndStoresOnlyPasswordHash() {
        when(users.existsByEmail("person@example.com")).thenReturn(false);
        when(users.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        User created = service.register("Person", " Person@Example.com ", "a-long-password-123");

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(users).save(captor.capture());
        User stored = captor.getValue();
        assertEquals("person@example.com", stored.getEmail());
        assertNotEquals("a-long-password-123", stored.getPasswordHashed());
        assertTrue(encoder.matches("a-long-password-123", stored.getPasswordHashed()));
        assertEquals(UserRole.USER, stored.getRole());
    }

    @Test void registrationRejectsDuplicateEmail() {
        when(users.existsByEmail("person@example.com")).thenReturn(true);
        assertThrows(ResponseStatusException.class,
            () -> service.register("Person", "PERSON@example.com", "a-long-password-123"));
        verify(users, never()).save(any());
    }

    @Test void loginUsesGenericUnauthorizedForUnknownEmail() {
        when(users.findByEmail("missing@example.com")).thenReturn(Optional.empty());
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
            () -> service.authenticate("missing@example.com", "wrong-password"));
        assertEquals(401, error.getStatusCode().value());
    }

    @Test void profileUpdateRejectsEmailOwnedByAnotherAccount() {
        User user = new User("Person", "person@example.com", encoder.encode("a-long-password-123"), UserRole.USER);
        when(users.findById(7L)).thenReturn(Optional.of(user));
        when(users.existsByEmailAndIdNot("other@example.com", 7L)).thenReturn(true);
        assertThrows(ResponseStatusException.class,
            () -> service.update(7L, "Person", "other@example.com"));
        verify(users, never()).save(any());
    }
}
