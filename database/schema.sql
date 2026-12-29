-- AgriDoctor AI - reference schema (PostgreSQL)
-- CSE4104-7A-T08
--
-- The Django migrations in backend/*/migrations are the source of truth and create these
-- tables automatically (python manage.py migrate). This file documents the design
-- (primary keys, foreign keys, constraints) from the Week 04 ER diagram.
-- JWT logout also uses the token_blacklist_* tables created by simplejwt's migrations.

CREATE TABLE users (
    id            BIGSERIAL PRIMARY KEY,
    username      VARCHAR(150) NOT NULL UNIQUE,
    email         VARCHAR(254) NOT NULL UNIQUE,
    password      VARCHAR(128) NOT NULL,                 -- PBKDF2-SHA256 hash
    full_name     VARCHAR(150) NOT NULL,
    role          VARCHAR(10)  NOT NULL DEFAULT 'farmer'
                  CHECK (role IN ('farmer', 'student', 'admin')),
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    is_staff      BOOLEAN      NOT NULL DEFAULT FALSE,
    is_superuser  BOOLEAN      NOT NULL DEFAULT FALSE,
    last_login    TIMESTAMPTZ,
    date_joined   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE crops (
    id           BIGSERIAL PRIMARY KEY,
    name         VARCHAR(100) NOT NULL UNIQUE,
    description  TEXT         NOT NULL DEFAULT '',
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE diseases (
    id             BIGSERIAL PRIMARY KEY,
    crop_id        BIGINT       NOT NULL REFERENCES crops (id) ON DELETE CASCADE,
    name           VARCHAR(150) NOT NULL,
    is_healthy     BOOLEAN      NOT NULL DEFAULT FALSE,
    symptoms       TEXT         NOT NULL DEFAULT '',
    prevention     TEXT         NOT NULL DEFAULT '',
    care_guidance  TEXT         NOT NULL DEFAULT '',
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_disease_per_crop UNIQUE (crop_id, name)
);

CREATE TABLE predictions (
    id                      BIGSERIAL PRIMARY KEY,
    user_id                 BIGINT       NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    crop_id                 BIGINT       REFERENCES crops (id) ON DELETE SET NULL,
    disease_id              BIGINT       REFERENCES diseases (id) ON DELETE SET NULL,
    image                   VARCHAR(255) NOT NULL,        -- stored file path
    predicted_condition     VARCHAR(200) NOT NULL,
    confidence_score        NUMERIC(5,2) NOT NULL CHECK (confidence_score BETWEEN 0 AND 100),
    confidence_level        VARCHAR(10)  NOT NULL CHECK (confidence_level IN ('high', 'medium', 'low')),
    low_confidence_warning  BOOLEAN      NOT NULL DEFAULT FALSE,
    care_guidance           TEXT         NOT NULL DEFAULT '',
    ai_source               VARCHAR(10)  NOT NULL CHECK (ai_source IN ('gemini', 'mock')),
    raw_response            JSONB        NOT NULL DEFAULT '{}'::jsonb,
    created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_predictions_user_created ON predictions (user_id, created_at DESC);
CREATE INDEX idx_diseases_crop ON diseases (crop_id);
