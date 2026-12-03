CREATE TABLE app_user (
  id UUID PRIMARY KEY,
  email VARCHAR(254) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  display_name VARCHAR(60) NOT NULL,
  role VARCHAR(16) NOT NULL CHECK (role IN ('STUDENT','ADMIN')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE post (
  id UUID PRIMARY KEY,
  author_id UUID REFERENCES app_user(id) ON DELETE SET NULL,
  kind VARCHAR(24) NOT NULL CHECK (kind IN ('CHAT','COMPLAINT','NOTICE','LOST_FOUND','FEEDBACK','SUGGESTION')),
  title VARCHAR(160),
  body VARCHAR(4000) NOT NULL,
  alias VARCHAR(40),
  category VARCHAR(40),
  image_path VARCHAR(500),
  status VARCHAR(20) NOT NULL CHECK (status IN ('PENDING','PUBLISHED','REMOVED')),
  moderation_note VARCHAR(500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  moderated_at TIMESTAMPTZ,
  moderated_by UUID REFERENCES app_user(id) ON DELETE SET NULL
);
CREATE INDEX post_feed_idx ON post(kind, status, created_at DESC);
CREATE TABLE post_report (
  id UUID PRIMARY KEY,
  post_id UUID NOT NULL REFERENCES post(id) ON DELETE CASCADE,
  reporter_id UUID REFERENCES app_user(id) ON DELETE SET NULL,
  reason VARCHAR(500) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(post_id, reporter_id)
);
