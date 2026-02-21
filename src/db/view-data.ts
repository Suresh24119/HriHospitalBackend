import 'dotenv/config';
import sql from './connection';

async function viewData() {
  try {
    console.log('📊 HOSPITAL MANAGEMENT DATABASE\n');
    console.log('='.repeat(80));
    
    // Get all doctors
    console.log('\n👨‍⚕️ DOCTORS TABLE:');
    console.log('-'.repeat(80));
    const doctors = await sql`SELECT * FROM doctors ORDER BY id`;
    console.table(doctors.map(d => ({
      ID: d.id,
      Name: d.name,
      Specialty: d.specialty,
      Department: d.dept,
      Rating: d.rating,
      Reviews: d.reviews,
      Experience: `${d.exp} years`,
      Available: d.available,
      Badge: d.badge || 'N/A'
    })));
    
    // Get all appointments
    console.log('\n📅 APPOINTMENTS TABLE:');
    console.log('-'.repeat(80));
    const appointments = await sql`SELECT * FROM appointments ORDER BY created_at DESC`;
    if (appointments.length > 0) {
      console.table(appointments.map(a => ({
        ID: a.id,
        Patient: a.patient_name,
        Doctor: a.doctor_name,
        Service: a.service_name,
        Date: a.date,
        Time: a.time,
        Status: a.status
      })));
    } else {
      console.log('No appointments yet.');
    }
    
    // Get all contact messages
    console.log('\n📧 CONTACT MESSAGES TABLE:');
    console.log('-'.repeat(80));
    const contacts = await sql`SELECT * FROM contact_messages ORDER BY created_at DESC`;
    if (contacts.length > 0) {
      console.table(contacts.map(c => ({
        ID: c.id,
        Name: c.name,
        Email: c.email,
        Department: c.dept,
        Status: c.status,
        Created: new Date(c.created_at).toLocaleString()
      })));
    } else {
      console.log('No contact messages yet.');
    }
    
    // Database statistics
    console.log('\n📈 DATABASE STATISTICS:');
    console.log('-'.repeat(80));
    const stats = await sql`
      SELECT 
        (SELECT COUNT(*) FROM doctors) as total_doctors,
        (SELECT COUNT(*) FROM appointments) as total_appointments,
        (SELECT COUNT(*) FROM contact_messages) as total_contacts
    `;
    console.table(stats.map(s => ({
      'Total Doctors': s.total_doctors,
      'Total Appointments': s.total_appointments,
      'Total Contact Messages': s.total_contacts
    })));
    
    // Show detailed doctor info
    console.log('\n👨‍⚕️ DETAILED DOCTOR INFORMATION:');
    console.log('-'.repeat(80));
    for (const doctor of doctors) {
      console.log(`\n${doctor.name} (ID: ${doctor.id})`);
      console.log(`  Specialty: ${doctor.specialty}`);
      console.log(`  Department: ${doctor.dept}`);
      console.log(`  Rating: ${doctor.rating}/5.0 (${doctor.reviews} reviews)`);
      console.log(`  Experience: ${doctor.exp} years`);
      console.log(`  Available: ${doctor.available}`);
      console.log(`  Bio: ${doctor.bio}`);
      console.log(`  Education:`);
      doctor.education.forEach((edu: string) => console.log(`    - ${edu}`));
    }
    
    console.log('\n' + '='.repeat(80));
    console.log('✅ Database query completed successfully!\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error viewing data:', error);
    process.exit(1);
  }
}

viewData();
