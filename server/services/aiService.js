import { anthropic } from '../config/claude.js';
import { query } from '../config/db.js';
import { buildSystemPrompt } from '../prompts/systemPrompt.js';
import { quickActions } from '../prompts/scriptTypes.js';
import { AppError } from '../utils/AppError.js';
import { logger } from '../utils/logger.js';

async function getContentDna(userId) {
  try {
    const { rows } = await query('SELECT * FROM content_dna WHERE user_id = $1', [userId]);
    return rows[0] || null;
  } catch {
    return null;
  }
}

async function getConversation(conversationId, userId) {
  const { rows } = await query(
    'SELECT * FROM ai_conversations WHERE id = $1 AND user_id = $2',
    [conversationId, userId]
  );
  return rows[0] || null;
}

async function checkGenerationLimit(userId) {
  try {
    const { rows } = await query(
      'SELECT * FROM subscriptions WHERE user_id = $1',
      [userId]
    );
    if (rows.length === 0) return; // No subscription tracking yet

    const sub = rows[0];

    // Reset counter if past reset date
    if (sub.generations_reset_at && new Date(sub.generations_reset_at) < new Date()) {
      await query(
        `UPDATE subscriptions SET ai_generations_used = 0, generations_reset_at = NOW() + INTERVAL '30 days' WHERE user_id = $1`,
        [userId]
      );
      return;
    }

    // Pro users have no limit (ai_generations_limit is NULL)
    if (sub.plan === 'pro' || sub.ai_generations_limit === null) return;

    if (sub.ai_generations_used >= sub.ai_generations_limit) {
      throw new AppError(
        'Free tier generation limit reached. Upgrade to Pro for unlimited generations.',
        403,
        'GENERATION_LIMIT_REACHED'
      );
    }
  } catch (err) {
    if (err instanceof AppError) throw err;
    // Table may not exist yet — allow generation
  }
}

async function incrementGenerationCount(userId) {
  try {
    await query(
      'UPDATE subscriptions SET ai_generations_used = ai_generations_used + 1, updated_at = NOW() WHERE user_id = $1',
      [userId]
    );
  } catch {
    // Table may not exist yet
  }
}

export async function streamGeneration(req, res) {
  const userId = req.user.id;
  const { conversationId, message, scriptType, tone, quickAction, swipeFileId } = req.body;

  if (!message) {
    throw new AppError('Message is required', 400, 'VALIDATION_ERROR');
  }

  await checkGenerationLimit(userId);

  // Load Content DNA for personalization
  const contentDna = await getContentDna(userId);

  // Load reference transcript if swipeFileId provided
  let referenceTranscript = null;
  if (swipeFileId) {
    try {
      const { rows } = await query(
        'SELECT transcript FROM swipe_file WHERE id = $1 AND user_id = $2',
        [swipeFileId, userId]
      );
      if (rows[0]) referenceTranscript = rows[0].transcript;
    } catch { /* ignore */ }
  }

  // Build system prompt
  let systemPrompt = buildSystemPrompt({ contentDna, scriptType, tone, referenceTranscript });

  // Add quick action addendum if present
  if (quickAction && quickActions[quickAction]) {
    systemPrompt += '\n\n## Special Instruction:\n' + quickActions[quickAction].systemAddendum;
  }

  // Load or create conversation
  let conversation;
  let conversationMessages = [];

  if (conversationId) {
    conversation = await getConversation(conversationId, userId);
    if (conversation) {
      conversationMessages = conversation.messages || [];
    }
  }

  // Add user message
  conversationMessages.push({ role: 'user', content: message });

  // Set SSE headers
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });

  try {
    const stream = anthropic.messages.stream({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      system: systemPrompt,
      messages: conversationMessages.map(({ role, content }) => ({ role, content })),
    });

    let fullResponse = '';

    stream.on('text', (text) => {
      fullResponse += text;
      res.write(`data: ${JSON.stringify({ type: 'delta', text })}\n\n`);
    });

    stream.on('error', (err) => {
      logger.error('Claude stream error:', err);
      res.write(`data: ${JSON.stringify({ type: 'error', message: 'Generation failed' })}\n\n`);
      res.end();
    });

    stream.on('end', async () => {
      // Save assistant message
      conversationMessages.push({ role: 'assistant', content: fullResponse });

      // Create or update conversation
      let savedConversationId = conversationId;
      try {
        if (conversation) {
          await query(
            'UPDATE ai_conversations SET messages = $1, updated_at = NOW() WHERE id = $2',
            [JSON.stringify(conversationMessages), conversationId]
          );
        } else {
          const title = message.slice(0, 100);
          const { rows } = await query(
            `INSERT INTO ai_conversations (user_id, title, conversation_type, script_type, messages)
             VALUES ($1, $2, 'script_gen', $3, $4)
             RETURNING id`,
            [userId, title, scriptType || 'short-form', JSON.stringify(conversationMessages)]
          );
          savedConversationId = rows[0].id;
        }
      } catch (err) {
        logger.error('Failed to save conversation:', err);
      }

      await incrementGenerationCount(userId);

      res.write(`data: ${JSON.stringify({ type: 'done', conversationId: savedConversationId })}\n\n`);
      res.end();
    });
  } catch (err) {
    logger.error('Stream creation failed:', err);
    res.write(`data: ${JSON.stringify({ type: 'error', message: 'Failed to start generation' })}\n\n`);
    res.end();
  }
}

export async function generateFromHook(req, res) {
  const { hookText, scriptType, tone } = req.body;
  if (!hookText) {
    throw new AppError('hookText is required', 400, 'VALIDATION_ERROR');
  }

  // Rewrite as a generation request with the hook as context
  req.body.message = `Write a complete ${scriptType || 'short-form'} video script using this hook as the opening:\n\n"${hookText}"\n\nBuild out the body and CTA to match this hook's energy and style.`;
  return streamGeneration(req, res);
}

export async function listConversations(userId, type) {
  const whereClause = type
    ? 'WHERE user_id = $1 AND conversation_type = $2'
    : 'WHERE user_id = $1';
  const params = type ? [userId, type] : [userId];

  const { rows } = await query(
    `SELECT id, title, conversation_type, script_type, created_at, updated_at
     FROM ai_conversations ${whereClause}
     ORDER BY updated_at DESC
     LIMIT 50`,
    params
  );
  return rows;
}

export async function getConversationById(conversationId, userId) {
  const conv = await getConversation(conversationId, userId);
  if (!conv) throw new AppError('Conversation not found', 404, 'NOT_FOUND');
  return conv;
}

export async function deleteConversation(conversationId, userId) {
  const { rowCount } = await query(
    'DELETE FROM ai_conversations WHERE id = $1 AND user_id = $2',
    [conversationId, userId]
  );
  if (rowCount === 0) throw new AppError('Conversation not found', 404, 'NOT_FOUND');
}
