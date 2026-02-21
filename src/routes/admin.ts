import express from 'express'
import { adminAuth } from '../middleware/auth'
import sql from '../db/connection'

const router = express.Router()

// Apply auth middleware to all admin routes
router.use(adminAuth)

// Admin Profile & Password Update
router.put('/profile', async (req, res) => {
  try {
    const { username, email, full_name, currentPassword, newPassword } = req.body
    const adminId = (req as any).admin.id

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ success: false, error: 'Current password is required' })
      }
      const admin = await sql`SELECT password FROM admins WHERE id = ${adminId}`
      if (admin.length === 0 || currentPassword !== admin[0].password) {
        return res.status(401).json({ success: false, error: 'Incorrect current password' })
      }
    }

    const updated = await sql`
      UPDATE admins 
      SET 
        username = COALESCE(${username}, username),
        email = COALESCE(${email}, email),
        full_name = COALESCE(${full_name}, full_name),
        password = CASE WHEN ${newPassword} IS NOT NULL THEN ${newPassword} ELSE password END,
        updated_at = NOW()
      WHERE id = ${adminId}
      RETURNING id, username, email, full_name, role
    `

    if (updated.length === 0) {
      return res.status(404).json({ success: false, error: 'Admin not found' })
    }

    res.json({ success: true, user: updated[0] })
  } catch (err) {
    console.error('Update profile error:', err)
    res.status(500).json({ success: false, error: 'Failed to update profile' })
  }
})

// Dashboard statistics
router.get('/stats', async (req, res) => {
  try {
    const stats = await sql`
      SELECT 
        (SELECT COUNT(*) FROM appointments) as total_appointments,
        (SELECT COUNT(*) FROM appointments WHERE status = 'pending') as pending_appointments,
        (SELECT COUNT(*) FROM appointments WHERE status = 'confirmed') as confirmed_appointments,
        (SELECT COUNT(*) FROM doctors) as total_doctors,
        (SELECT COUNT(*) FROM contact_messages) as total_contacts,
        (SELECT COUNT(*) FROM contact_messages WHERE status = 'unread') as unread_contacts
    `

    res.json({
      success: true,
      data: {
        totalAppointments: parseInt(stats[0].total_appointments),
        pendingAppointments: parseInt(stats[0].pending_appointments),
        confirmedAppointments: parseInt(stats[0].confirmed_appointments),
        totalDoctors: parseInt(stats[0].total_doctors),
        totalContacts: parseInt(stats[0].total_contacts),
        unreadContacts: parseInt(stats[0].unread_contacts),
      }
    })
  } catch (error) {
    console.error('Error fetching stats:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch statistics' })
  }
})

// Appointments management
router.get('/appointments', async (req, res) => {
  try {
    const appointments = await sql`SELECT * FROM appointments ORDER BY created_at DESC`
    res.json({ success: true, data: appointments })
  } catch (error) {
    console.error('Error fetching appointments:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch appointments' })
  }
})

router.put('/appointments/:id', async (req, res) => {
  try {
    const { id } = req.params
    const updates = req.body

    const updated = await sql`
      UPDATE appointments 
      SET 
        status = COALESCE(${updates.status}, status),
        notes = COALESCE(${updates.notes}, notes),
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `

    if (updated.length === 0) {
      return res.status(404).json({ success: false, error: 'Appointment not found' })
    }

    res.json({ success: true, data: updated[0] })
  } catch (error) {
    console.error('Error updating appointment:', error)
    res.status(500).json({ success: false, error: 'Failed to update appointment' })
  }
})

router.delete('/appointments/:id', async (req, res) => {
  try {
    const { id } = req.params
    const deleted = await sql`DELETE FROM appointments WHERE id = ${id} RETURNING id`
    if (deleted.length === 0) {
      return res.status(404).json({ success: false, error: 'Appointment not found' })
    }
    res.json({ success: true, message: 'Appointment deleted' })
  } catch (error) {
    console.error('Error deleting appointment:', error)
    res.status(500).json({ success: false, error: 'Failed to delete appointment' })
  }
})

// Contact messages management
router.get('/contacts', async (req, res) => {
  try {
    const contacts = await sql`SELECT * FROM contact_messages ORDER BY created_at DESC`
    res.json({ success: true, data: contacts })
  } catch (error) {
    console.error('Error fetching contacts:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch contacts' })
  }
})

router.put('/contacts/:id', async (req, res) => {
  try {
    const { id } = req.params
    const updates = req.body

    const updated = await sql`
      UPDATE contact_messages 
      SET 
        status = COALESCE(${updates.status}, status),
        reply_content = CASE WHEN ${updates.reply_content} IS NOT NULL THEN ${updates.reply_content} ELSE reply_content END,
        replied_at = CASE WHEN ${updates.reply_content} IS NOT NULL THEN NOW() ELSE replied_at END,
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `

    if (updated.length === 0) {
      return res.status(404).json({ success: false, error: 'Contact message not found' })
    }

    res.json({ success: true, data: updated[0] })
  } catch (error) {
    console.error('Error updating contact:', error)
    res.status(500).json({ success: false, error: 'Failed to update contact' })
  }
})

router.delete('/contacts/:id', async (req, res) => {
  try {
    const { id } = req.params
    const deleted = await sql`DELETE FROM contact_messages WHERE id = ${id} RETURNING id`
    if (deleted.length === 0) {
      return res.status(404).json({ success: false, error: 'Contact message not found' })
    }
    res.json({ success: true, message: 'Contact message deleted' })
  } catch (error) {
    console.error('Error deleting contact:', error)
    res.status(500).json({ success: false, error: 'Failed to delete contact' })
  }
})

const transformDoctor = (d: any) => ({
  ...d,
  badgeColor: d.badge_color,
  img: d.img?.includes('placeholder.com') || d.img?.includes('placehold.co')
    ? 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=400'
    : d.img
})

// Doctors list
router.get('/doctors', async (req, res) => {
  try {
    let doctors = await sql`SELECT * FROM doctors ORDER BY id`
    res.json({ success: true, data: doctors.map(transformDoctor) })
  } catch (error) {
    console.error('Error fetching doctors:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch doctors' })
  }
})

// Get single doctor by ID
router.get('/doctors/:id', async (req, res) => {
  try {
    const { id } = req.params
    const doctor = await sql`SELECT * FROM doctors WHERE id = ${id}`
    if (doctor.length === 0) {
      return res.status(404).json({ success: false, error: 'Doctor not found' })
    }
    res.json({ success: true, data: transformDoctor(doctor[0]) })
  } catch (error) {
    console.error('Error fetching doctor:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch doctor' })
  }
})

// Add new doctor
router.post('/doctors', async (req, res) => {
  try {
    const {
      name, specialty, dept, rating, reviews, exp, available, badge, badge_color,
      img, bio, education, phone, email, hospital, specialties
    } = req.body

    const newDoctor = await sql`
      INSERT INTO doctors (
        name, specialty, dept, rating, reviews, exp, available, badge, badge_color, 
        img, bio, education, phone, email, hospital, specialties
      ) VALUES (
        ${name}, ${specialty}, ${dept}, ${rating || 0}, ${reviews || 0}, ${exp}, 
        ${available || 'Not available'}, ${badge}, ${badge_color}, ${img}, ${bio}, 
        ${education || []}, ${phone}, ${email}, ${hospital || 'Hari Urology and Kidney Hospital'},
        ${specialties || ['General Medicine']}
      )
      RETURNING *
    `
    res.status(201).json({ success: true, data: transformDoctor(newDoctor[0]), message: 'Doctor added successfully' })
  } catch (error) {
    console.error('Error adding doctor:', error)
    res.status(500).json({ success: false, error: 'Failed to add doctor' })
  }
})

// Update doctor
router.put('/doctors/:id', async (req, res) => {
  try {
    const { id } = req.params
    const updates = req.body

    const updated = await sql`
      UPDATE doctors 
      SET 
        name = COALESCE(${updates.name}, name),
        specialty = COALESCE(${updates.specialty}, specialty),
        dept = COALESCE(${updates.dept}, dept),
        rating = COALESCE(${updates.rating}, rating),
        reviews = COALESCE(${updates.reviews}, reviews),
        exp = COALESCE(${updates.exp}, exp),
        available = COALESCE(${updates.available}, available),
        badge = COALESCE(${updates.badge}, badge),
        badge_color = COALESCE(${updates.badge_color}, badge_color),
        img = COALESCE(${updates.img}, img),
        bio = COALESCE(${updates.bio}, bio),
        education = COALESCE(${updates.education}, education),
        phone = COALESCE(${updates.phone}, phone),
        email = COALESCE(${updates.email}, email),
        hospital = COALESCE(${updates.hospital}, hospital),
        specialties = COALESCE(${updates.specialties}, specialties),
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `

    if (updated.length === 0) {
      return res.status(404).json({ success: false, error: 'Doctor not found' })
    }
    res.json({ success: true, data: transformDoctor(updated[0]), message: 'Doctor updated successfully' })
  } catch (error) {
    console.error('Error updating doctor:', error)
    res.status(500).json({ success: false, error: 'Failed to update doctor' })
  }
})

// Delete doctor
router.delete('/doctors/:id', async (req, res) => {
  try {
    const { id } = req.params
    const deleted = await sql`DELETE FROM doctors WHERE id = ${id} RETURNING id`
    if (deleted.length === 0) {
      return res.status(404).json({ success: false, error: 'Doctor not found' })
    }
    res.json({ success: true, message: 'Doctor deleted successfully' })
  } catch (error) {
    console.error('Error deleting doctor:', error)
    res.status(500).json({ success: false, error: 'Failed to delete doctor' })
  }
})

export default router
