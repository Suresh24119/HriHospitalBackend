import { neon } from '@neondatabase/serverless';
import 'dotenv/config';

const sql = neon(process.env.DATABASE_URL!);

async function migrate() {
    try {
        console.log('🚀 Starting migration: Adding phone, email, and hospital columns to doctors table...');

        await sql`
      ALTER TABLE doctors 
      ADD COLUMN IF NOT EXISTS phone VARCHAR(50),
      ADD COLUMN IF NOT EXISTS email VARCHAR(255),
      ADD COLUMN IF NOT EXISTS hospital VARCHAR(255) DEFAULT 'Hari Urology and Kidney Hospital'
    `;

        console.log('✅ Migration successful: Columns added.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
}

migrate();
