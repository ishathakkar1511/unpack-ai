-- Run this once against your PostgreSQL database to create the schema.
-- CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name           VARCHAR(100) NOT NULL,
  email          VARCHAR(255) UNIQUE NOT NULL,
  password_hash  VARCHAR(255) NOT NULL,
  created_at     TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS explanations (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  input_text    TEXT NOT NULL,
  level         VARCHAR(20) NOT NULL CHECK (level IN ('Beginner','Intermediate','Developer','Expert')),
  purpose       VARCHAR(30) NOT NULL CHECK (purpose IN ('General Understanding','Study','Interview Preparation','Project Learning')),
  ai_response   JSONB NOT NULL,
  created_at    TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS saved_terms (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  explanation_id  UUID REFERENCES explanations(id) ON DELETE SET NULL,
  term            VARCHAR(255) NOT NULL,
  meaning         TEXT NOT NULL,
  created_at      TIMESTAMP DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_explanations_user ON explanations(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_terms_user ON saved_terms(user_id);
