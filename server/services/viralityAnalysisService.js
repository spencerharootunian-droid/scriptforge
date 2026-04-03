import { anthropic } from '../config/claude.js';
import { buildViralityPrompt } from '../prompts/viralityPrompt.js';
import { query } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { logger } from '../utils/logger.js';

export async function analyzeVirality({ transcript, caption, platform }) {
  if (!transcript) {
    throw new AppError('Transcript is required for virality analysis', 400, 'VALIDATION_ERROR');
  }

  const prompt = buildViralityPrompt(transcript, caption, platform);

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = response.content[0].text;

    // Parse JSON from response (handle markdown code blocks)
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Could not parse virality analysis response');
    }

    const analysis = JSON.parse(jsonMatch[0]);
    return {
      viralityScore: analysis.viralityScore,
      analysis,
    };
  } catch (err) {
    logger.error('Virality analysis failed:', err);
    throw new AppError('Virality analysis failed', 500, 'ANALYSIS_FAILED');
  }
}

export async function getAnalysisForEntry(swipeFileId, userId) {
  const { rows } = await query(
    'SELECT virality_score, virality_analysis FROM swipe_file WHERE id = $1 AND user_id = $2',
    [swipeFileId, userId]
  );
  if (rows.length === 0) throw new AppError('Entry not found', 404, 'NOT_FOUND');
  return { viralityScore: rows[0].virality_score, analysis: rows[0].virality_analysis };
}
