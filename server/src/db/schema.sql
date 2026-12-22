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

CREATE TABLE IF NOT EXISTS follow_up_questions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  explanation_id  UUID NOT NULL REFERENCES explanations(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question        TEXT NOT NULL,
  answer          TEXT NOT NULL,
  created_at      TIMESTAMP DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_followups_explanation ON follow_up_questions(explanation_id);

CREATE INDEX IF NOT EXISTS idx_explanations_user ON explanations(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_terms_user ON saved_terms(user_id);


-- ALTER TABLE explanations
--   ADD COLUMN IF NOT EXISTS source_type VARCHAR(10) NOT NULL DEFAULT 'text'
--     CHECK (source_type IN ('text', 'pdf')),
--   ADD COLUMN IF NOT EXISTS source_filename VARCHAR(255),
--   ADD COLUMN IF NOT EXISTS page_count INTEGER;

CREATE TABLE IF NOT EXISTS otp_codes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code_hash   VARCHAR(255) NOT NULL,
  purpose     VARCHAR(20) NOT NULL DEFAULT 'signup',
  expires_at  TIMESTAMP NOT NULL,
  used_at     TIMESTAMP,
  attempts    INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMP DEFAULT now()
);
 
CREATE INDEX IF NOT EXISTS idx_otp_user ON otp_codes(user_id);


-- ---------- Semantic search ----------
-- A "vector" is just a list of numbers that captures the meaning of a text.
-- We store it as a plain Postgres array (no extension to install); the
-- similarity maths happens in Node.

-- CREATE TABLE IF NOT EXISTS explanation_embeddings (
--   explanation_id  UUID PRIMARY KEY REFERENCES explanations(id) ON DELETE CASCADE,
--   user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
--   model           VARCHAR(150) NOT NULL,
--   embedding       REAL[] NOT NULL,
--   created_at      TIMESTAMP DEFAULT now()
-- );

-- CREATE TABLE IF NOT EXISTS saved_term_embeddings (
--   saved_term_id   UUID PRIMARY KEY REFERENCES saved_terms(id) ON DELETE CASCADE,
--   user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
--   model           VARCHAR(150) NOT NULL,
--   embedding       REAL[] NOT NULL,
--   created_at      TIMESTAMP DEFAULT now()
-- );

-- CREATE INDEX IF NOT EXISTS idx_explanation_embeddings_user ON explanation_embeddings(user_id);
-- CREATE INDEX IF NOT EXISTS idx_saved_term_embeddings_user ON saved_term_embeddings(user_id);
 

 -- ---------- Usage analytics ----------
-- A diary of what each user does: one row per explanation created, term saved or
-- follow-up asked. Deleting the explanation/term later does NOT delete its diary
-- row, so lifetime statistics stay correct. (source_id is deliberately not a
-- foreign key for that reason.)
-- CREATE TABLE IF NOT EXISTS usage_events (
--   id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
--   user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
--   event_type   VARCHAR(30) NOT NULL
--                CHECK (event_type IN ('explanation_created', 'term_saved', 'followup_asked')),
--   source_id    UUID NOT NULL,
--   level        VARCHAR(20),
--   purpose      VARCHAR(30),
--   source_type  VARCHAR(10),
--   topic        VARCHAR(60),
--   terms        TEXT[] NOT NULL DEFAULT '{}',
--   created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
-- );

-- CREATE UNIQUE INDEX IF NOT EXISTS idx_usage_events_source ON usage_events(event_type, source_id);
-- CREATE INDEX IF NOT EXISTS idx_usage_events_user_time ON usage_events(user_id, created_at);