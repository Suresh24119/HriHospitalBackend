import 'dotenv/config';
import sql from './connection';

async function showAdmin() {
  try {
    const admins = await sql`SELECT * FROM admins`;
    
    console.log('\n🔐 ADMIN LOGIN CREDENTIALS');
    console.log('='.repeat(60));
    console.log(`Username: ${admins[0].username}`);
    console.log(`Password: ${admins[0].password}`);
    console.log(`Email: ${admins[0].email}`);
    console.log(`Full Name: ${admins[0].full_name}`);
    console.log(`Role: ${admins[0].role}`);
    console.log('='.repeat(60));
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

showAdmin();
