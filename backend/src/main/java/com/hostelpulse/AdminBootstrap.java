package com.hostelpulse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.time.Instant;
import java.util.UUID;

@Configuration
public class AdminBootstrap {
    @Bean ApplicationRunner bootstrapAdmin(UserRepository users, PasswordEncoder encoder,
            @Value("${app.bootstrap-admin-email}") String email,
            @Value("${app.bootstrap-admin-password}") String password) {
        return args -> {
            if (email.isBlank() && password.isBlank()) return;
            if (email.isBlank() || password.length() < 16) throw new IllegalStateException("Set both bootstrap admin values; password must be at least 16 characters.");
            String normalized=email.trim().toLowerCase();
            users.findByEmailIgnoreCase(normalized).ifPresentOrElse(existing -> {
                if (!"ADMIN".equals(existing.role)) throw new IllegalStateException("Bootstrap email is already a student account; refusing role escalation.");
            }, () -> {
                User admin=new User(); admin.id=UUID.randomUUID(); admin.email=normalized; admin.passwordHash=encoder.encode(password);
                admin.displayName="Hostel Administrator"; admin.role="ADMIN"; admin.createdAt=Instant.now(); users.save(admin);
            });
        };
    }
}
