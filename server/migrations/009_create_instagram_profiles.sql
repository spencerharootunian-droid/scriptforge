CREATE TABLE instagram_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    instagram_handle VARCHAR(255) NOT NULL,
    bio TEXT,
    follower_count INTEGER,
    profile_pic_url TEXT,
    scraped_reels JSONB DEFAULT '[]',
    last_synced_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
