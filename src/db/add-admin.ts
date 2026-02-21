import 'dotenv/config';
import sql from './connection';

async function addAdmin() {
  try {
    console.log('Creating admin table and adding admin user...\n');
    
    // Create admin table
    await sql`
      CREATE TABLE IF NOT EXISTS admins (
        id SERIAL PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        full_name VARCHAR(255),
        role VARCHAR(50) DEFAULT 'admin',
        is_active BOOLEAN DEFAULT true,
        last_login TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `;
    console.log('✅ Created admins table');
    
    // Insert default admin user
    await sql`
      INSERT INTO admins (username, password, email, full_name, role) 
      VALUES ('admin', 'admin123', 'admin@hospital.com', 'System Administrator', 'super_admin')
      ON CONFLICT (username) DO NOTHING
    `;
    console.log('✅ Added default admin user');
    
    // Get all admins
    const admins = await sql`SELECT id, username, password, email, full_name, role, is_active, created_at FROM admins`;
    
    console.log('\n👤 ADMIN USERS:');
    console.log('='.repeat(80));
    console.table(admins.map(a => ({
      ID: a.id,
      Username: a.username,
      Password: a.password,
      Email: a.email,
      'Full Name': a.full_name,
      Role: a.role,
      Active: a.is_active ? 'Yes' : 'No'
    })));
    
    console.log('\n🔐 ADMIN LOGIN CREDENTIALS:');
    console.log('='.repeat(80));
    console.log('Username: admin');
    console.log('Password: admin123');
    console.log('Email: admin@hospital.com');
    console.log('='.repeat(80));
    
    console.log('\n✅ Admin setup completed successfully!\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error adding admin:', error);
    process.exit(1);
  }
}

addAdmin();
