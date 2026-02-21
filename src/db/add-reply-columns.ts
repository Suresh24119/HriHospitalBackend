import 'dotenv/config';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

async function run() {
    try {
        console.log('Adding reply columns to contact_messages table...');

        await sql`
      ALTER TABLE contact_messages 
      ADD COLUMN IF NOT EXISTS reply_content TEXT,
      ADD COLUMN IF NOT EXISTS replied_at TIMESTAMP;
    `;

        console.log('✅ Successfully added reply_content and replied_at columns');
        process.exit(0);
    } catch (error) {
        console.error('❌ Failed to add columns:', error);
        process.exit(1);
    }
}

run();
