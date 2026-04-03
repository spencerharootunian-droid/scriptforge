import pg from 'pg';
import bcrypt from 'bcrypt';
import 'dotenv/config';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

async function seed() {
  const client = await pool.connect();
  try {
    console.log('Seeding database...');

    // Create test user
    const passwordHash = await bcrypt.hash('password123', 12);
    const { rows: users } = await client.query(
      `INSERT INTO users (email, password_hash, display_name, onboarding_completed)
       VALUES ('test@scriptforge.com', $1, 'Test Creator', true)
       ON CONFLICT (email) DO UPDATE SET display_name = 'Test Creator', password_hash = $1
       RETURNING id`,
      [passwordHash]
    );
    const userId = users[0].id;
    console.log('  ✓ Test user: test@scriptforge.com / password123');

    // Create subscription
    await client.query(
      `INSERT INTO subscriptions (user_id, plan, status, ai_generations_limit)
       VALUES ($1, 'free', 'active', 5)
       ON CONFLICT (user_id) DO NOTHING`,
      [userId]
    );

    // Create content_dna
    await client.query(
      `INSERT INTO content_dna (user_id) VALUES ($1)
       ON CONFLICT (user_id) DO NOTHING`,
      [userId]
    );

    // Create sample folder
    const { rows: folders } = await client.query(
      `INSERT INTO folders (user_id, name, color)
       VALUES ($1, 'TikTok Scripts', '#F43F5E')
       RETURNING id`,
      [userId]
    );

    // Create sample scripts
    await client.query(
      `INSERT INTO scripts (user_id, folder_id, title, plain_text, script_type, word_count)
       VALUES
         ($1, $2, 'Morning Routine Video', 'HOOK: You are wasting your mornings and I can prove it.\n\nBODY: For the last 90 days, I tested every morning routine on the internet...\n\nCTA: Follow for part 2 where I reveal the winner.', 'short-form', 35),
         ($1, NULL, 'Product Review Template', 'HOOK: I spent $500 so you dont have to.\n\nBODY: Here are the 3 products that actually work...\n\nCTA: Save this for later and drop a comment with what you want me to test next.', 'short-form', 32)`,
      [userId, folders[0].id]
    );
    console.log('  ✓ Sample scripts created');

    // Create sample swipe file entry
    await client.query(
      `INSERT INTO swipe_file (user_id, source_url, platform, title, hook_text, transcript, creator_name, virality_score)
       VALUES ($1, 'https://youtube.com/shorts/example', 'youtube', 'Viral Hook Example', 'Nobody is talking about this...', 'Nobody is talking about this but the algorithm changed everything last week. Here is what you need to know.', 'viral_creator', 8)`,
      [userId]
    );
    console.log('  ✓ Sample swipe file entry created');

    // Create sample note
    await client.query(
      `INSERT INTO notes (user_id, title, plain_text)
       VALUES ($1, 'Video Ideas', 'Morning routine comparison\nProduct haul for under $50\nDay in my life as a creator')`,
      [userId]
    );
    console.log('  ✓ Sample note created');

    console.log('\nSeed complete!');
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
