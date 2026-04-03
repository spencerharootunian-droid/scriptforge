CREATE TABLE hook_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    hook_text TEXT NOT NULL,
    score INTEGER NOT NULL CHECK (score >= 1 AND score <= 10),
    feedback TEXT,
    suggestions TEXT[] DEFAULT '{}',
    source_type VARCHAR(20),
    source_id UUID,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_hook_scores_user ON hook_scores(user_id);
CREATE INDEX idx_hook_scores_user_score ON hook_scores(user_id, score DESC);
