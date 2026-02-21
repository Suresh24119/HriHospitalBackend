import sql from './connection'

async function fixDoctorSequence() {
  try {
    console.log('🔧 Fixing doctor ID sequence...')
    
    // Get the maximum ID currently in the doctors table
    const result = await sql`SELECT MAX(id) as max_id FROM doctors`
    const maxId = result[0].max_id || 0
    
    console.log(`Current max ID: ${maxId}`)
    
    // Reset the sequence to start after the max ID
    await sql`SELECT setval('doctors_id_seq', ${maxId}, true)`
    
    console.log(`✅ Sequence reset to ${maxId}`)
    console.log('Next doctor will get ID:', maxId + 1)
    
    process.exit(0)
  } catch (error) {
    console.error('❌ Error:', error)
    process.exit(1)
  }
}

fixDoctorSequence()
