package com.hostelpulse;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name="app_user")
public class User {
    @Id public UUID id;
    @Column(nullable=false, unique=true, length=254) public String email;
    @Column(name="password_hash", nullable=false, length=100) public String passwordHash;
    @Column(name="display_name", nullable=false, length=60) public String displayName;
    @Column(nullable=false, length=16) public String role;
    @Column(name="created_at", nullable=false) public Instant createdAt;
    protected User() {}
}
