import sql from './connection';

const SERVICES = [
    { name: 'Cardiology', icon: 'favorite', tag: 'Top Service', desc: 'Comprehensive cardiac care — diagnostics, interventional procedures, and long-term management.', treatments: ['Echocardiography', 'Cardiac Catheterization', 'Coronary Angioplasty', 'Pacemaker Implantation', 'Heart Failure Management', 'Electrophysiology Studies', 'Cardiac Rehabilitation', 'Preventive Cardiology'] },
    { name: 'Neurology', icon: 'psychology', tag: null, desc: 'Expert diagnosis and treatment for stroke, epilepsy, Parkinson\'s, and complex neurological conditions.', treatments: ['Brain MRI & CT Scans', 'EEG Testing', 'Stroke Treatment', 'Epilepsy Management', 'Parkinson\'s Treatment', 'Memory Disorders', 'Headache & Migraine', 'Spinal Disorders'] },
    { name: 'Pediatrics', icon: 'child_care', tag: null, desc: 'Compassionate healthcare for every child, from newborns to adolescents.', treatments: ['Well-Child Visits', 'Vaccinations', 'Developmental Screening', 'Childhood Illness Treatment', 'Asthma Management', 'Nutritional Guidance', 'Behavioral Health', 'Adolescent Medicine'] },
    { name: 'Orthopedics', icon: 'accessibility_new', tag: null, desc: 'Surgical and non-surgical treatment for bone, joint, and sports injuries.', treatments: ['Joint Replacement', 'Sports Medicine', 'Fracture Care', 'Spine Surgery', 'Arthroscopy', 'Physical Therapy', 'Osteoporosis Treatment', 'Pediatric Orthopedics'] },
    { name: 'Oncology', icon: 'science', tag: null, desc: 'Advanced cancer screening, treatment, and support with a multidisciplinary team.', treatments: ['Chemotherapy', 'Radiation Therapy', 'Immunotherapy', 'Targeted Therapy', 'Surgical Oncology', 'Cancer Screening', 'Palliative Care', 'Clinical Trials'] },
    { name: 'Radiology', icon: 'biotech', tag: null, desc: 'High-resolution MRI, CT scans, and interventional radiology for accurate diagnoses.', treatments: ['MRI Imaging', 'CT Scanning', 'X-Ray Services', 'Ultrasound', 'PET Scanning', 'Interventional Radiology', 'Nuclear Medicine', 'Mammography'] },
];

async function seedServices() {
    try {
        console.log('🌱 Seeding services...');

        for (const s of SERVICES) {
            await sql`
        INSERT INTO services (name, icon, tag, description, treatments)
        VALUES (${s.name}, ${s.icon}, ${s.tag}, ${s.desc}, ${s.treatments})
        ON CONFLICT DO NOTHING
      `;
        }

        console.log('✅ Services seeded successfully!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Seeding failed:', err);
        process.exit(1);
    }
}

seedServices();
