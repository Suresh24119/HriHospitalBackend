import sql from './connection'

async function runMigration() {
    console.log('🚀 Starting migration: Add specialties column to doctors table...')

    try {
        // Check if column exists
        const columnExists = await sql`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'doctors' AND column_name = 'specialties'
    `

        if (columnExists.length === 0) {
            console.log('📝 Adding specialties column...')
            await sql`
        ALTER TABLE doctors 
        ADD COLUMN specialties TEXT[] DEFAULT ARRAY['General Medicine']::TEXT[]
      `
            console.log('✅ Specialties column added successfully.')
        } else {
            console.log('ℹ️ Specialties column already exists.')
        }

        // Set some initial data for existing doctors if column was just added or is empty
        console.log('📊 Updating initial specialties for existing doctors...')
        await sql`
      UPDATE doctors 
      SET specialties = ARRAY['Interventional Procedures', 'Preventive Care', 'Diagnostics']
      WHERE name = 'Dr. Michael Chen' AND (specialties IS NULL OR specialties = ARRAY['General Medicine']::TEXT[])
    `
        await sql`
      UPDATE doctors 
      SET specialties = ARRAY['Developmental Pediatrics', 'Childhood Chronic Disease', 'Immunization']
      WHERE name = 'Dr. Sarah Johnson' AND (specialties IS NULL OR specialties = ARRAY['General Medicine']::TEXT[])
    `
        await sql`
      UPDATE doctors 
      SET specialties = ARRAY['Clinical Neurology', 'Stroke Management', 'Research']
      WHERE name = 'Dr. Elena Rodriguez' AND (specialties IS NULL OR specialties = ARRAY['General Medicine']::TEXT[])
    `

        console.log('🎉 Migration completed successfully!')
    } catch (error) {
        console.error('❌ Migration failed:', error)
        process.exit(1)
    }
}

runMigration()
