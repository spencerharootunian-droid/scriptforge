CREATE TABLE scripts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    folder_id UUID REFERENCES folders(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL DEFAULT 'Untitled Script',
    content JSONB,
    plain_text TEXT,
    script_type VARCHAR(50),
    tone VARCHAR(50),
    word_count INTEGER DEFAULT 0,
    is_favorite BOOLEAN DEFAULT FALSE,
    tags TEXT[] DEFAULT '{}',
    ai_conversation_id UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_scripts_user ON scripts(user_id);
CREATE INDEX idx_scripts_folder ON scripts(folder_id);
CREATE INDEX idx_scripts_user_updated ON scripts(user_id, updated_at DESC);
