import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { logger } from './utils/logger.js';
import authRouter from './routes/auth.js';
import aiRouter from './routes/ai.js';
import scriptsRouter from './routes/scripts.js';
import foldersRouter from './routes/folders.js';
import swipeFileRouter from './routes/swipeFile.js';
import scraperRouter from './routes/scraper.js';
import viralityRouter from './routes/virality.js';
import hookScorerRouter from './routes/hookScorer.js';
import notesRouter from './routes/notes.js';
import contentDnaRouter from './routes/contentDna.js';
import instagramRouter from './routes/instagram.js';
import subscriptionRouter from './routes/subscription.js';
import webhookRouter from './routes/webhook.js';

const app = express();

// Stripe webhook needs raw body — mount BEFORE express.json()
app.use('/api/webhook/stripe', express.raw({ type: 'application/json' }), webhookRouter);

app.use(helmet());
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(morgan('dev'));
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRouter);
app.use('/api/ai', aiRouter);
app.use('/api/scripts', scriptsRouter);
app.use('/api/folders', foldersRouter);
app.use('/api/swipe-file', swipeFileRouter);
app.use('/api/scraper', scraperRouter);
app.use('/api/virality', viralityRouter);
app.use('/api/hooks', hookScorerRouter);
app.use('/api/notes', notesRouter);
app.use('/api/content-dna', contentDnaRouter);
app.use('/api/instagram', instagramRouter);
app.use('/api/subscription', subscriptionRouter);

app.use(errorHandler);

app.listen(env.port, () => {
  logger.info(`ScriptForge server running on port ${env.port}`);
});

export default app;
