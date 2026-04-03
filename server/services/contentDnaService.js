import { anthropic } from '../config/claude.js';
import { query } from '../config/db.js';
import { buildContentDnaAnalysisPrompt } from '../prompts/contentDnaPrompt.js';
import { AppError } from '../utils/AppError.js';
import { logger } from '../utils/logger.js';

export async function getContentDna(userId) {
  const { rows } = await query('SELECT * FROM content_dna WHERE user_id = $1', [userId]);
  if (rows.length === 0) {
    // Create one on the fly
    const { rows: newRows } = await query('INSERT INTO content_dna (user_id) VALUES ($1) RETURNING *', [userId]);
    return newRows[0];
  }
  return rows[0];
}

export async function updateContentDna(userId, data) {
  const { rows } = await query(
    `UPDATE content_dna SET
       niche = COALESCE($1, niche),
       target_audience = COALESCE($2, target_audience),
       voice_description = COALESCE($3, voice_description),
       tone_keywords = COALESCE($4, tone_keywords),
       recurring_themes = COALESCE($5, recurring_themes),
       hook_style = COALESCE($6, hook_style),
       cta_style = COALESCE($7, cta_style),
       content_pillars = COALESCE($8, content_pillars),
       sample_scripts = COALESCE($9, sample_scripts),
       updated_at = NOW()
     WHERE user_id = $10 RETURNING *`,
    [
      data.niche, data.targetAudience, data.voiceDescription,
      data.toneKeywords, data.recurringThemes, data.hookStyle,
      data.ctaStyle, data.contentPillars, data.sampleScripts,
      userId,
    ]
  );
  if (rows.length === 0) throw new AppError('Content DNA not found', 404, 'NOT_FOUND');
  return rows[0];
}

export async function analyzeContentDna(userId) {
  // Gather scripts
  const { rows: scripts } = await query(
    'SELECT plain_text FROM scripts WHERE user_id = $1 ORDER BY updated_at DESC LIMIT 20',
    [userId]
  );

  // Gather swipe file hooks
  const { rows: swipeHooks } = await query(
    'SELECT hook_text FROM swipe_file WHERE user_id = $1 AND hook_text IS NOT NULL ORDER BY created_at DESC LIMIT 30',
    [userId]
  );

  const scriptTexts = scripts.map((s) => s.plain_text).filter(Boolean);
  const hookTexts = swipeHooks.map((s) => s.hook_text).filter(Boolean);

  if (scriptTexts.length === 0 && hookTexts.length === 0) {
    throw new AppError('Need at least one script or swipe file entry to analyze', 400, 'INSUFFICIENT_DATA');
  }

  const prompt = buildContentDnaAnalysisPrompt(scriptTexts, hookTexts);

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = response.content[0].text;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Could not parse Content DNA analysis');

    const analysis = JSON.parse(jsonMatch[0]);

    // Save to database
    const { rows } = await query(
      `UPDATE content_dna SET
         ai_analysis = $1,
         tone_keywords = $2,
         recurring_themes = $3,
         hook_style = $4,
         cta_style = $5,
         content_pillars = $6,
         voice_description = $7,
         updated_at = NOW()
       WHERE user_id = $8 RETURNING *`,
      [
        JSON.stringify(analysis),
        analysis.toneKeywords || [],
        analysis.recurringThemes || [],
        analysis.hookStyle,
        analysis.ctaStyle,
        analysis.contentPillars || [],
        analysis.voiceSummary,
        userId,
      ]
    );

    return rows[0];
  } catch (err) {
    if (err instanceof AppError) throw err;
    logger.error('Content DNA analysis failed:', err);
    throw new AppError('Analysis failed', 500, 'ANALYSIS_FAILED');
  }
}
