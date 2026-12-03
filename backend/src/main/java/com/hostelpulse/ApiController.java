package com.hostelpulse;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.io.IOException;
import java.nio.file.*;
import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api")
public class ApiController {
    private static final Set<String> KINDS = Set.of("CHAT", "COMPLAINT", "NOTICE", "LOST_FOUND", "FEEDBACK", "SUGGESTION");
    private final UserRepository users;
    private final PostRepository posts;
    private final PasswordEncoder encoder;
    private final Path uploadDir;

    public ApiController(UserRepository users, PostRepository posts, PasswordEncoder encoder, @Value("${app.uploads-dir}") String dir) {
        this.users=users; this.posts=posts; this.encoder=encoder; this.uploadDir=Paths.get(dir).toAbsolutePath().normalize();
    }
    public record Register(@Email @NotBlank @Size(max=254) String email, @NotBlank @Size(min=12,max=72) String password, @NotBlank @Size(max=60) String displayName) {}
    public record NewPost(@NotBlank String kind, @Size(max=160) String title, @NotBlank @Size(max=4000) String body, @Size(max=40) String alias, @Size(max=40) String category) {}
    public record PostView(UUID id, String kind, String title, String body, String alias, String category, String imageUrl, Instant createdAt) {}

    @PostMapping("/auth/register") @Transactional
    public Map<String,Object> register(@Valid @RequestBody Register input) {
        String email=input.email().trim().toLowerCase(Locale.ROOT);
        if (users.findByEmailIgnoreCase(email).isPresent()) throw new ResponseStatusException(HttpStatus.CONFLICT,"Account unavailable");
        User u=new User(); u.id=UUID.randomUUID(); u.email=email; u.passwordHash=encoder.encode(input.password()); u.displayName=input.displayName().trim(); u.role="STUDENT"; u.createdAt=Instant.now(); users.save(u);
        return Map.of("id",u.id,"displayName",u.displayName,"role",u.role);
    }
    @GetMapping("/auth/me")
    public Map<String,Object> me(Authentication auth) { User u=current(auth); return Map.of("id",u.id,"displayName",u.displayName,"role",u.role); }
    @GetMapping("/posts")
    public List<PostView> feed(@RequestParam(required=false) String kind) {
        List<Post> list=kind==null ? posts.findTop200ByStatusOrderByCreatedAtDesc("PUBLISHED") : posts.findTop200ByStatusAndKindOrderByCreatedAtDesc("PUBLISHED", validKind(kind));
        return list.stream().map(this::view).toList();
    }
    @PostMapping(value="/posts", consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    @Transactional
    public PostView create(@Valid @RequestPart("post") NewPost input, @RequestPart(value="image",required=false) MultipartFile image, Authentication auth) throws IOException {
        String kind=validKind(input.kind()); String imagePath=image==null?null:store(image);
        Post p=new Post(); p.id=UUID.randomUUID(); p.author=current(auth); p.kind=kind; p.title=clean(input.title()); p.body=input.body().trim(); p.alias=clean(input.alias()); p.category=clean(input.category()); p.imagePath=imagePath; p.status="PENDING"; p.createdAt=Instant.now();
        posts.save(p); return view(p);
    }
    @GetMapping("/admin/posts")
    public List<PostView> reviewQueue(@RequestParam(defaultValue="PENDING") String status) {
        if (!Set.of("PENDING","PUBLISHED","REMOVED").contains(status)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid status");
        return posts.findTop200ByStatusOrderByCreatedAtDesc(status).stream().map(this::view).toList();
    }
    public record Moderation(@NotBlank @Size(max=500) String note) {}
    @PostMapping("/admin/posts/{id}/publish") @Transactional
    public PostView publish(@PathVariable UUID id, @Valid @RequestBody Moderation action, Authentication auth) { return moderate(id,"PUBLISHED",action.note(),auth); }
    @DeleteMapping("/admin/posts/{id}") @Transactional
    public PostView remove(@PathVariable UUID id, @RequestBody(required=false) Moderation action, Authentication auth) { return moderate(id,"REMOVED",action==null?"Removed by administrator":action.note(),auth); }
    private PostView moderate(UUID id,String status,String note,Authentication auth) {
        Post p=posts.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND)); p.status=status; p.moderationNote=note; p.moderatedAt=Instant.now(); p.moderatedBy=current(auth); posts.save(p); return view(p);
    }
    private String store(MultipartFile file) throws IOException {
        if(file.isEmpty() || file.getSize()>3*1024*1024) throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE,"Image must be under 3 MB");
        byte[] bytes=file.getBytes(); String ext;
        if(starts(bytes,0xFF,0xD8,0xFF)) ext="jpg";
        else if(starts(bytes,0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A)) ext="png";
        else if(starts(bytes,0x52,0x49,0x46,0x46) && bytes.length>12 && bytes[8]=='W' && bytes[9]=='E' && bytes[10]=='B' && bytes[11]=='P') ext="webp";
        else throw new ResponseStatusException(HttpStatus.UNSUPPORTED_MEDIA_TYPE,"Only JPEG, PNG, and WebP images are allowed");
        Files.createDirectories(uploadDir); String name=UUID.randomUUID()+"."+ext;
        Files.write(uploadDir.resolve(name),bytes,StandardOpenOption.CREATE_NEW); return name;
    }
    private boolean starts(byte[] bytes,int... sig) { if(bytes.length<sig.length)return false; for(int i=0;i<sig.length;i++) if((bytes[i]&255)!=sig[i])return false; return true; }
    private PostView view(Post p) { return new PostView(p.id,p.kind,p.title,p.body,p.alias,p.category,p.imagePath==null?null:"/api/images/"+p.imagePath,p.createdAt); }
    @GetMapping("/images/{name}") public org.springframework.http.ResponseEntity<org.springframework.core.io.Resource> image(@PathVariable String name) throws IOException {
        if(!name.matches("[0-9a-fA-F-]{36}\\.(jpg|png|webp)")) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        Path path=uploadDir.resolve(name).normalize(); if(!path.startsWith(uploadDir)||!Files.exists(path)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return org.springframework.http.ResponseEntity.ok().header("X-Content-Type-Options","nosniff").body(new org.springframework.core.io.FileSystemResource(path));
    }
    private User current(Authentication auth) { return users.findByEmailIgnoreCase(auth.getName()).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED)); }
    private String validKind(String kind) { String k=kind.toUpperCase(Locale.ROOT); if(!KINDS.contains(k))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid post kind"); return k; }
    private String clean(String value) { return value==null||value.isBlank()?null:value.trim(); }
}
