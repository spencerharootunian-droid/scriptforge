CREATE TABLE content_dna (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    niche VARCHAR(255),
    target_audience TEXT,
    voice_description TEXT,
    tone_keywords TEXT[] DEFAULT '{}',
    recurring_themes TEXT[] DEFAULT '{}',
    hook_style TEXT,
    cta_style TEXT,
    content_pillars TEXT[] DEFAULT '{}',
    ai_analysis JSONB,
    sample_scripts TEXT[] DEFAULT '{}',
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
