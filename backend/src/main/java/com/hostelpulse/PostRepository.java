package com.hostelpulse;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;
public interface PostRepository extends JpaRepository<Post, UUID> {
    List<Post> findTop200ByStatusAndKindOrderByCreatedAtDesc(String status, String kind);
    List<Post> findTop200ByStatusOrderByCreatedAtDesc(String status);
}
