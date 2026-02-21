import 'dotenv/config';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

async function migrate() {
  try {
    console.log('Starting database migration...');

    // Create doctors table
    await sql`
      CREATE TABLE IF NOT EXISTS doctors (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        specialty VARCHAR(255) NOT NULL,
        dept VARCHAR(100) NOT NULL,
        rating DECIMAL(2,1) DEFAULT 0,
        reviews INTEGER DEFAULT 0,
        exp INTEGER NOT NULL,
        available VARCHAR(255),
        badge VARCHAR(100),
        badge_color VARCHAR(20),
        img TEXT,
        bio TEXT,
        education TEXT[],
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `;
    console.log('✅ Created doctors table');

    // Create appointments table
    await sql`
      CREATE TABLE IF NOT EXISTS appointments (
        id VARCHAR(50) PRIMARY KEY,
        patient_name VARCHAR(255) NOT NULL,
        patient_email VARCHAR(255) NOT NULL,
        patient_phone VARCHAR(50) NOT NULL,
        doctor_id INTEGER REFERENCES doctors(id),
        doctor_name VARCHAR(255) NOT NULL,
        service_id INTEGER NOT NULL,
        service_name VARCHAR(255) NOT NULL,
        date DATE NOT NULL,
        time VARCHAR(20) NOT NULL,
        status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `;
    console.log('✅ Created appointments table');

    // Create contact_messages table
    await sql`
      CREATE TABLE IF NOT EXISTS contact_messages (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        dept VARCHAR(100) NOT NULL,
        message TEXT NOT NULL,
        status VARCHAR(20) DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied')),
        reply_content TEXT,
        replied_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `;
    console.log('✅ Created contact_messages table');

    // Create indexes
    await sql`CREATE INDEX IF NOT EXISTS idx_appointments_doctor_id ON appointments(doctor_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(date)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages(status)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_doctors_dept ON doctors(dept)`;
    console.log('✅ Created indexes');

    // Insert doctors data
    await sql`
      INSERT INTO doctors (id, name, specialty, dept, rating, reviews, exp, available, badge, badge_color, img, bio, education) VALUES
      (1, 'Dr. Michael Chen', 'Senior Cardiologist', 'Cardiology', 4.9, 128, 15, 'Today, 2:30 PM', 'Available Today', 'green', 
       'https://lh3.googleusercontent.com/aida-public/AB6AXuAJPMlUODZ7bEudcafZLuIr5EnQrH1urRLLswIpecHABpPvpbQGJlZu16YYbioeFoeUHWSS8nBccWgr5JNxf0F3JuDnzyM0-UMRuk6E1W7jO6Br4zBhXpwi7FRY8Zl9jZht1W40XTrfXJS9L86THwZNU8YYctuw83BlttoVyx7AN13_Sct_QfEdhI_ePZiGdnmQ0lotMv2XQo0G_i50N40DOWbV4cRjDwTE_--1PtbsY5_R395LFtl1HrfWvLAVjnfwRQEhIf5X2YU',
       'Dr. Chen is a leading interventional cardiologist with 15 years of expertise in complex coronary interventions and structural heart disease.',
       ARRAY['MD, Harvard Medical School', 'Residency – Johns Hopkins Hospital', 'Fellowship – Cleveland Clinic (Cardiology)'])
      ON CONFLICT (id) DO NOTHING
    `;

    await sql`
      INSERT INTO doctors (id, name, specialty, dept, rating, reviews, exp, available, badge, badge_color, img, bio, education) VALUES
      (2, 'Dr. Sarah Johnson', 'Pediatric Specialist', 'Pediatrics', 4.8, 95, 10, 'Tomorrow', 'New Patients', 'blue',
       'https://lh3.googleusercontent.com/aida-public/AB6AXuCkt7TspNani5k-FD8Pflcu6DrgGI0g2clqJB11eZpmc_Tt-lQfshPJxiACqRpTn6f5XuLvik4c3Dns3hTrL0kp8H2d_FRD532n7A3_E4e1_Ylz7xpn5lh20EXJwmuV7EnPis3t_lv4ayNXrQW54QJAoNMYlrmne0U5UhcyRinb2Q7x_K8fTOc7okkzY2FM5BJo3w9mfK9AuDOKR60jTPjzHQftYnSpvxVrv-prVCBQmxmYHRN75wysJHnwF0DmdDPv7z3ZT2T6AKo',
       'Dr. Johnson specializes in pediatric medicine with a focus on developmental pediatrics and childhood chronic disease management.',
       ARRAY['MD, Stanford University School of Medicine', ${'Residency – UCSF Benioff Children\'s Hospital'}])
      ON CONFLICT (id) DO NOTHING
    `;

    await sql`
      INSERT INTO doctors (id, name, specialty, dept, rating, reviews, exp, available, badge, badge_color, img, bio, education) VALUES
      (3, 'Dr. Elena Rodriguez', 'Neurology Lead', 'Neurology', 5.0, 210, 22, 'Today, 4:00 PM', NULL, NULL,
       'https://lh3.googleusercontent.com/aida-public/AB6AXuCCCpYY7mpp-kkpjc12W6WdD2c5o3S5XydRwU4kRUXQH6TlvSLmmZQjwQQLAn0rdXTjc5nPgzwjjaQd8A-WlAgw5cG0LOn6pIjZ6z7PaWAq47mO0kfWb2qbBn-0q3D3jG1LFSya6Otahy35isxpUDmq9EqD6inkeGox-fF6-zcz4a5p6B4E6f_QRq-Y0u8KsaRr1utbakGK34WqsS-NjrZ--apCW4HRgbP4uAwSiJ8zLBnZ5xcpxwWwo8p6Yo4zlpvPN2u8qQjYkac',
       'Dr. Rodriguez is an internationally recognized neurologist with over 22 years in clinical practice and research.',
       ARRAY['MD, Columbia University College of Physicians', 'Residency – Massachusetts General Hospital'])
      ON CONFLICT (id) DO NOTHING
    `;
    console.log('✅ Inserted doctors data');

    console.log('\n✅ Database migration completed successfully!');
    console.log('✅ Tables: doctors, appointments, contact_messages');
    console.log('✅ Indexes created for better performance');
    console.log('✅ 3 doctors added to database');

    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrate();
