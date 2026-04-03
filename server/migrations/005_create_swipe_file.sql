CREATE TABLE swipe_file (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    source_url TEXT NOT NULL,
    platform VARCHAR(50),
    title VARCHAR(500),
    creator_name VARCHAR(255),
    thumbnail_url TEXT,
    transcript TEXT,
    hook_text TEXT,
    caption TEXT,
    hashtags TEXT[] DEFAULT '{}',
    notes TEXT,
    tags TEXT[] DEFAULT '{}',
    metrics JSONB,
    virality_score INTEGER,
    virality_analysis JSONB,
    scraped_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_swipe_file_user ON swipe_file(user_id);
CREATE INDEX idx_swipe_file_platform ON swipe_file(user_id, platform);
