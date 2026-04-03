import axios from 'axios';
import * as cheerio from 'cheerio';
import { query } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { logger } from '../utils/logger.js';

export async function linkProfile(userId, handle) {
  const cleanHandle = handle.replace(/^@/, '').trim();
  if (!cleanHandle) throw new AppError('Instagram handle is required', 400, 'VALIDATION_ERROR');

  // Scrape public profile metadata
  let bio = '', followerCount = 0, profilePicUrl = '';
  try {
    const { data: html } = await axios.get(`https://www.instagram.com/${cleanHandle}/`, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
    });
    const $ = cheerio.load(html);
    const description = $('meta[property="og:description"]').attr('content') || '';
    profilePicUrl = $('meta[property="og:image"]').attr('content') || '';

    // Parse follower count from description (format: "X Followers, Y Following, Z Posts - ...")
    const match = description.match(/([\d,.]+[KMkm]?)\s+Followers/i);
    if (match) {
      let count = match[1].replace(/,/g, '');
      if (count.endsWith('K') || count.endsWith('k')) followerCount = parseFloat(count) * 1000;
      else if (count.endsWith('M') || count.endsWith('m')) followerCount = parseFloat(count) * 1000000;
      else followerCount = parseInt(count, 10);
    }

    // Extract bio (after the " - " in og:description)
    const bioPart = description.split(' - ').slice(1).join(' - ');
    bio = bioPart ? bioPart.trim().replace(/"/g, '') : '';
  } catch (err) {
    logger.warn('Instagram profile scrape partial failure:', err.message);
  }

  // Upsert
  const { rows } = await query(
    `INSERT INTO instagram_profiles (user_id, instagram_handle, bio, follower_count, profile_pic_url, last_synced_at)
     VALUES ($1, $2, $3, $4, $5, NOW())
     ON CONFLICT (user_id) DO UPDATE SET
       instagram_handle = $2, bio = $3, follower_count = $4, profile_pic_url = $5, last_synced_at = NOW()
     RETURNING *`,
    [userId, cleanHandle, bio, followerCount, profilePicUrl]
  );

  return rows[0];
}

export async function unlinkProfile(userId) {
  const { rowCount } = await query('DELETE FROM instagram_profiles WHERE user_id = $1', [userId]);
  if (rowCount === 0) throw new AppError('No linked profile', 404, 'NOT_FOUND');
}

export async function getProfile(userId) {
  const { rows } = await query('SELECT * FROM instagram_profiles WHERE user_id = $1', [userId]);
  if (rows.length === 0) return null;
  return rows[0];
}

export async function syncProfile(userId) {
  const profile = await getProfile(userId);
  if (!profile) throw new AppError('No linked profile', 404, 'NOT_FOUND');
  return linkProfile(userId, profile.instagram_handle);
}
