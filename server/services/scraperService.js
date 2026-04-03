import axios from 'axios';
import * as cheerio from 'cheerio';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

function detectPlatform(url) {
  if (url.includes('tiktok.com')) return 'tiktok';
  if (url.includes('instagram.com')) return 'instagram';
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
  return 'other';
}

async function scrapeYouTube(url) {
  try {
    // Dynamic import for youtube-transcript (ESM)
    const { YoutubeTranscript } = await import('youtube-transcript');

    // Extract video ID
    const match = url.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    const videoId = match?.[1];
    if (!videoId) throw new Error('Invalid YouTube URL');

    // Get transcript
    const transcriptItems = await YoutubeTranscript.fetchTranscript(videoId);
    const transcript = transcriptItems.map((i) => i.text).join(' ');

    // Get page metadata
    const { data: html } = await axios.get(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
    });
    const $ = cheerio.load(html);
    const title = $('meta[property="og:title"]').attr('content') || $('title').text();
    const thumbnail = $('meta[property="og:image"]').attr('content');
    const description = $('meta[property="og:description"]').attr('content') || '';

    // Extract first line as hook
    const hookText = transcript.split(/[.!?]/).filter(Boolean)[0]?.trim() || transcript.slice(0, 100);

    // Extract hashtags from description
    const hashtags = description.match(/#\w+/g) || [];

    return {
      platform: 'youtube',
      title,
      transcript,
      hookText,
      caption: description,
      hashtags,
      thumbnailUrl: thumbnail,
      creatorName: $('link[itemprop="name"]').attr('content') || '',
    };
  } catch (err) {
    logger.error('YouTube scrape failed:', err.message);
    throw err;
  }
}

async function scrapeTikTokOrInstagram(url, platform) {
  // Use Supadata API if available, otherwise fall back to metadata scraping
  if (env.supadataApiKey) {
    try {
      const { data } = await axios.get('https://api.supadata.ai/v1/transcript', {
        params: { url },
        headers: { 'x-api-key': env.supadataApiKey },
      });
      return {
        platform,
        title: data.title || '',
        transcript: data.transcript || data.text || '',
        hookText: (data.transcript || data.text || '').split(/[.!?\n]/).filter(Boolean)[0]?.trim() || '',
        caption: data.description || '',
        hashtags: (data.description || '').match(/#\w+/g) || [],
        thumbnailUrl: data.thumbnail || '',
        creatorName: data.author || '',
      };
    } catch (err) {
      logger.warn('Supadata API failed, falling back to metadata scrape:', err.message);
    }
  }

  // Fallback: scrape OG metadata
  try {
    const { data: html } = await axios.get(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
      maxRedirects: 5,
    });
    const $ = cheerio.load(html);
    const title = $('meta[property="og:title"]').attr('content') || '';
    const description = $('meta[property="og:description"]').attr('content') || '';
    const thumbnail = $('meta[property="og:image"]').attr('content') || '';

    return {
      platform,
      title,
      transcript: description, // Best we can get without API
      hookText: description.split(/[.!?\n]/).filter(Boolean)[0]?.trim() || '',
      caption: description,
      hashtags: description.match(/#\w+/g) || [],
      thumbnailUrl: thumbnail,
      creatorName: '',
    };
  } catch (err) {
    logger.error(`${platform} metadata scrape failed:`, err.message);
    throw err;
  }
}

export async function extractFromUrl(url) {
  const platform = detectPlatform(url);

  switch (platform) {
    case 'youtube':
      return scrapeYouTube(url);
    case 'tiktok':
    case 'instagram':
      return scrapeTikTokOrInstagram(url, platform);
    default:
      return scrapeTikTokOrInstagram(url, 'other');
  }
}
