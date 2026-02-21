import sql from './connection'

const doctors = [
  {
    id: 1,
    name: 'Dr. Michael Chen',
    specialty: 'Senior Cardiologist',
    dept: 'Cardiology',
    rating: 4.9,
    reviews: 128,
    exp: 15,
    available: 'Today, 2:30 PM',
    badge: 'Available Today',
    badge_color: 'green',
    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAJPMlUODZ7bEudcafZLuIr5EnQrH1urRLLswIpecHABpPvpbQGJlZu16YYbioeFoeUHWSS8nBccWgr5JNxf0F3JuDnzyM0-UMRuk6E1W7jO6Br4zBhXpwi7FRY8Zl9jZht1W40XTrfXJS9L86THwZNU8YYctuw83BlttoVyx7AN13_Sct_QfEdhI_ePZiGdnmQ0lotMv2XQo0G_i50N40DOWbV4cRjDwTE_--1PtbsY5_R395LFtl1HrfWvLAVjnfwRQEhIf5X2YU',
    bio: 'Dr. Chen is a leading interventional cardiologist with 15 years of expertise in complex coronary interventions and structural heart disease. He is known for his patient-first philosophy and has published over 50 peer-reviewed papers.',
    education: ['MD, Harvard Medical School', 'Residency – Johns Hopkins Hospital', 'Fellowship – Cleveland Clinic (Cardiology)'],
  },
  {
    id: 2,
    name: 'Dr. Sarah Johnson',
    specialty: 'Pediatric Specialist',
    dept: 'Pediatrics',
    rating: 4.8,
    reviews: 95,
    exp: 10,
    available: 'Tomorrow',
    badge: 'New Patients',
    badge_color: 'blue',
    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCkt7TspNani5k-FD8Pflcu6DrgGI0g2clqJB11eZpmc_Tt-lQfshPJxiACqRpTn6f5XuLvik4c3Dns3hTrL0kp8H2d_FRD532n7A3_E4e1_Ylz7xpn5lh20EXJwmuV7EnPis3t_lv4ayNXrQW54QJAoNMYlrmne0U5UhcyRinb2Q7x_K8fTOc7okkzY2FM5BJo3w9mfK9AuDOKR60jTPjzHQftYnSpvxVrv-prVCBQmxmYHRN75wysJHnwF0DmdDPv7z3ZT2T6AKo',
    bio: 'Dr. Johnson specializes in pediatric medicine with a focus on developmental pediatrics and childhood chronic disease management. Her warm demeanor makes her a favorite among young patients and their families.',
    education: ['MD, Stanford University School of Medicine', 'Residency – UCSF Benioff Children\'s Hospital', 'Fellowship – Boston Children\'s Hospital'],
  },
  {
    id: 3,
    name: 'Dr. Elena Rodriguez',
    specialty: 'Neurology Lead',
    dept: 'Neurology',
    rating: 5.0,
    reviews: 210,
    exp: 22,
    available: 'Today, 4:00 PM',
    badge: null,
    badge_color: null,
    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCCCpYY7mpp-kkpjc12W6WdD2c5o3S5XydRwU4kRUXQH6TlvSLmmZQjwQQLAn0rdXTjc5nPgzwjjaQd8A-WlAgw5cG0LOn6pIjZ6z7PaWAq47mO0kfWb2qbBn-0q3D3jG1LFSya6Otahy35isxpUDmq9EqD6inkeGox-fF6-zcz4a5p6B4E6f_QRq-Y0u8KsaRr1utbakGK34WqsS-NjrZ--apCW4HRgbP4uAwSiJ8zLBnZ5xcpxwWwo8p6Yo4zlpvPN2u8qQjYkac',
    bio: 'Dr. Rodriguez is an internationally recognized neurologist with over 22 years in clinical practice and research. Her work on neurodegenerative diseases has been cited by leading institutions worldwide.',
    education: ['MD, Columbia University College of Physicians', 'Residency – Massachusetts General Hospital', 'Fellowship – Mayo Clinic (Neurology)'],
  },
  {
    id: 4,
    name: 'Dr. Jane Smith',
    specialty: 'Senior Cardiologist',
    dept: 'Cardiology',
    rating: 4.9,
    reviews: 120,
    exp: 15,
    available: 'Today, 2:30 PM',
    badge: 'Available Today',
    badge_color: 'green',
    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDQCZhLUFJhxlJk1XmTo9gDSx7qUaprWOzhFl-4aKgu8_WqmzJmkvpZuf7AbToJMd5AiMKcHjWSPhL4Th7C3uvRzkqVMrSdWGVKgxqzQlB6fVXcIopGPVk4gJtnWwYEuGlqcNMpZuhYMQZ1itrJhT1_zOuPX9LCwEV7ODwktaUTGx4aGh8AdaBmSqN_EVURwmiS1yl7ZyrZ7fe2GH6GxU5S3eoZ14650xNDlkZ2otZx6D5B0HNhgDVHQpts_38m9AAb4GI8XTuWnaE',
    bio: 'Dr. Smith specializes in interventional cardiology with over 15 years of experience in heart health and prevention. She has pioneered minimally invasive cardiac procedures used across the region.',
    education: ['MD, Yale School of Medicine', 'Residency – Mount Sinai Hospital', 'Fellowship – Texas Heart Institute'],
  },
  {
    id: 5,
    name: 'Dr. Robert Chen',
    specialty: 'Cardiology Specialist',
    dept: 'Cardiology',
    rating: 4.8,
    reviews: 85,
    exp: 12,
    available: 'Tomorrow',
    badge: null,
    badge_color: null,
    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD0UV6zghDYR866y5P0mnZTSNLjtI0cl7Pvf1JhJL1HQdFiNIBg9IhC6INynq-a-6c-qc43Donxm_uT4DgqUysifq9QS3-Ug8NslQIShLhmED1yKAjIhBqi6wrJyp6aExnFZduphUb67eTb7pONODcDhN38tdzB5kW9JUhkQz0-31xRg4-hs_85FJoOdVT5eZ4W5kOe6CRIfRXf7t-oKmCd5CpRjgSqKmV4z48y43UV5iMbic_EG0feeHzcxs4rLnns8GDpOvKgQ0k',
    bio: 'Dr. Robert Chen is an expert in rhythm disorders and echocardiography, committed to patient-centered cardiovascular care. He has a special interest in preventive cardiology and heart failure management.',
    education: ['MD, Duke University School of Medicine', 'Residency – Northwestern Memorial Hospital', 'Fellowship – Cleveland Clinic'],
  },
  {
    id: 6,
    name: 'Dr. Marcus Thorne',
    specialty: 'Vascular Surgeon',
    dept: 'Orthopedics',
    rating: 4.7,
    reviews: 94,
    exp: 18,
    available: 'Wednesday',
    badge: null,
    badge_color: null,
    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC9G-aCozDHH-4SjSPeige-Aw1UAJV-UmmbyLFW6hTJnvZFWAH0yCZ_c6-NC3e_rP3j1SxgYEhCQ1oXKqEbdoOIyd8Ng0VWTtK-Q9GqH9NizavWrQAEU3u05ZnjYYbZK9CJvwaTCKC0Z6N4C6IL2VJ70GvTiwSZv8h16YQUNlRefNDqASqCIGw3Cb6FREHfZIVzg2jrRhlS0Vn65Qyr-QmBi0jGVh_pJ_eoelyVlgkPtQGY6LXkoYAwIuTZlw_oSPX6IVWrqbrhxLk',
    bio: 'Dr. Thorne is a specialist in minimally invasive vascular procedures and complex circulatory system diagnostics with 18 years of surgical experience.',
    education: ['MD, Johns Hopkins University', 'Residency – UCSF Medical Center', 'Fellowship – Mayo Clinic (Vascular Surgery)'],
  },
]

async function addAllDoctors() {
  try {
    console.log('🏥 Adding all doctors to database...')
    
    for (const doctor of doctors) {
      // Check if doctor already exists
      const existing = await sql`SELECT id FROM doctors WHERE id = ${doctor.id}`
      
      if (existing.length > 0) {
        console.log(`⚠️  Doctor ${doctor.name} already exists, updating...`)
        await sql`
          UPDATE doctors SET
            name = ${doctor.name},
            specialty = ${doctor.specialty},
            dept = ${doctor.dept},
            rating = ${doctor.rating},
            reviews = ${doctor.reviews},
            exp = ${doctor.exp},
            available = ${doctor.available},
            badge = ${doctor.badge},
            badge_color = ${doctor.badge_color},
            img = ${doctor.img},
            bio = ${doctor.bio},
            education = ${doctor.education}
          WHERE id = ${doctor.id}
        `
      } else {
        console.log(`✅ Adding ${doctor.name}...`)
        await sql`
          INSERT INTO doctors (
            id, name, specialty, dept, rating, reviews, exp, 
            available, badge, badge_color, img, bio, education
          ) VALUES (
            ${doctor.id}, ${doctor.name}, ${doctor.specialty}, ${doctor.dept},
            ${doctor.rating}, ${doctor.reviews}, ${doctor.exp}, ${doctor.available},
            ${doctor.badge}, ${doctor.badge_color}, ${doctor.img}, ${doctor.bio}, ${doctor.education}
          )
        `
      }
    }
    
    console.log('✅ All doctors added successfully!')
    
    // Show all doctors
    const allDoctors = await sql`SELECT id, name, specialty, dept FROM doctors ORDER BY id`
    console.log('\n📋 Current doctors in database:')
    allDoctors.forEach(d => {
      console.log(`   ${d.id}. ${d.name} - ${d.specialty} (${d.dept})`)
    })
    
    process.exit(0)
  } catch (error) {
    console.error('❌ Error:', error)
    process.exit(1)
  }
}

addAllDoctors()
