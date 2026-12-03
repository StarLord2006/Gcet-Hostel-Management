package com.hostelpulse;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name="post")
public class Post {
    @Id public UUID id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="author_id") public User author;
    @Column(nullable=false, length=24) public String kind;
    @Column(length=160) public String title;
    @Column(nullable=false, length=4000) public String body;
    @Column(length=40) public String alias;
    @Column(length=40) public String category;
    @Column(name="image_path", length=500) public String imagePath;
    @Column(nullable=false, length=20) public String status;
    @Column(name="moderation_note", length=500) public String moderationNote;
    @Column(name="created_at", nullable=false) public Instant createdAt;
    @Column(name="moderated_at") public Instant moderatedAt;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="moderated_by") public User moderatedBy;
    protected Post() {}
}
