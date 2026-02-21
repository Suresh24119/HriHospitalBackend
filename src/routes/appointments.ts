import { Router, Request, Response } from 'express'
import { body, param, validationResult } from 'express-validator'
import { v4 as uuidv4 } from 'uuid'
import sql from '../db/connection'
import { Appointment, ApiResponse } from '../types'
import { sendAppointmentConfirmation } from '../services/email'

const router = Router()

// Validation middleware
const validateAppointment = [
  body('patientName').trim().notEmpty().withMessage('Patient name is required'),
  body('patientEmail').isEmail().withMessage('Valid email is required'),
  body('patientPhone').optional().matches(/^[\d\s\-\+\(\)]+$/).withMessage('Invalid phone number'),
  body('doctorId').isInt().withMessage('Doctor ID must be a number'),
  body('serviceId').isInt().withMessage('Service ID must be a number'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('time').notEmpty().withMessage('Time is required'),
]

/**
 * POST /api/appointments
 * Create a new appointment
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    console.log('📝 Received booking request')
    console.log('Request body:', JSON.stringify(req.body, null, 2))

    // Manual validation
    if (!req.body.patientName || !req.body.patientEmail || !req.body.doctorId || !req.body.date || !req.body.time) {
      console.log('❌ Missing required fields')
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      })
    }

    let appointmentId = ''
    let isUnique = false
    let attempts = 0

    while (!isUnique && attempts < 10) {
      appointmentId = `HCG-${Math.floor(10000 + Math.random() * 90000)}`
      const existing = await sql`SELECT id FROM appointments WHERE id = ${appointmentId}`
      if (existing.length === 0) {
        isUnique = true
      }
      attempts++
    }

    if (!isUnique) throw new Error('Could not generate a unique confirmation number')

    console.log('✅ Creating appointment with ID:', appointmentId)

    const appointment = await sql`
      INSERT INTO appointments (
        id, patient_name, patient_email, patient_phone,
        doctor_id, doctor_name, service_id, service_name,
        date, time, status, notes
      ) VALUES (
        ${appointmentId},
        ${req.body.patientName},
        ${req.body.patientEmail},
        ${req.body.patientPhone || ''},
        ${req.body.doctorId},
        ${req.body.doctorName},
        ${req.body.serviceId},
        ${req.body.serviceName},
        ${req.body.date},
        ${req.body.time},
        'pending',
        ${req.body.notes || ''}
      )
      RETURNING *
    `

    console.log('✅ Appointment created successfully')

    // Send auto-reply confirmation email to patient
    sendAppointmentConfirmation({
      patientName: req.body.patientName,
      patientEmail: req.body.patientEmail,
      doctorName: req.body.doctorName || 'Your Doctor',
      serviceName: req.body.serviceName || 'Your Service',
      date: req.body.date,
      time: req.body.time,
      confirmationNumber: appointmentId,
    }).catch(err => console.error('⚠️ Email send failed (non-blocking):', err.message))

    const response: ApiResponse<any> = {
      success: true,
      data: appointment[0],
      message: 'Appointment created successfully',
    }

    res.status(201).json(response)
  } catch (error: any) {
    console.error('❌ Error creating appointment:', error.message)
    console.error('Stack:', error.stack)
    res.status(500).json({
      success: false,
      error: 'Failed to create appointment',
      details: error.message
    })
  }
})

/**
 * GET /api/appointments/:id
 * Get appointment by ID
 */
router.get('/:id', param('id').notEmpty(), async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const appointment = await sql`SELECT * FROM appointments WHERE id = ${id}`

    if (appointment.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Appointment not found',
      })
    }

    const response: ApiResponse<any> = {
      success: true,
      data: appointment[0],
    }

    res.json(response)
  } catch (error) {
    console.error('Error fetching appointment:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch appointment' })
  }
})

/**
 * GET /api/appointments
 * Get all appointments (with optional filters)
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const { status, doctorId, date } = req.query

    let appointments

    if (status && doctorId && date) {
      appointments = await sql`
        SELECT * FROM appointments 
        WHERE status = ${status} AND doctor_id = ${Number(doctorId)} AND date = ${date}
        ORDER BY created_at DESC
      `
    } else if (status && doctorId) {
      appointments = await sql`
        SELECT * FROM appointments 
        WHERE status = ${status} AND doctor_id = ${Number(doctorId)}
        ORDER BY created_at DESC
      `
    } else if (status && date) {
      appointments = await sql`
        SELECT * FROM appointments 
        WHERE status = ${status} AND date = ${date}
        ORDER BY created_at DESC
      `
    } else if (doctorId && date) {
      appointments = await sql`
        SELECT * FROM appointments 
        WHERE doctor_id = ${Number(doctorId)} AND date = ${date}
        ORDER BY created_at DESC
      `
    } else if (status) {
      appointments = await sql`
        SELECT * FROM appointments WHERE status = ${status}
        ORDER BY created_at DESC
      `
    } else if (doctorId) {
      appointments = await sql`
        SELECT * FROM appointments WHERE doctor_id = ${Number(doctorId)}
        ORDER BY created_at DESC
      `
    } else if (date) {
      appointments = await sql`
        SELECT * FROM appointments WHERE date = ${date}
        ORDER BY created_at DESC
      `
    } else {
      appointments = await sql`SELECT * FROM appointments ORDER BY created_at DESC`
    }

    const response: ApiResponse<any[]> = {
      success: true,
      data: appointments,
    }

    res.json(response)
  } catch (error) {
    console.error('Error fetching appointments:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch appointments' })
  }
})

/**
 * PATCH /api/appointments/:id/status
 * Update appointment status
 */
router.patch('/:id/status', [
  param('id').notEmpty(),
  body('status').isIn(['pending', 'confirmed', 'completed', 'cancelled']),
], async (req: Request, res: Response) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors.array(),
    })
  }

  try {
    const { id } = req.params
    const updated = await sql`
      UPDATE appointments 
      SET status = ${req.body.status}, updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `

    if (updated.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Appointment not found',
      })
    }

    const response: ApiResponse<any> = {
      success: true,
      data: updated[0],
      message: 'Appointment status updated',
    }

    res.json(response)
  } catch (error) {
    console.error('Error updating appointment status:', error)
    res.status(500).json({ success: false, error: 'Failed to update appointment' })
  }
})

/**
 * POST /api/appointments/:id/cancel
 * Cancel an appointment
 */
router.post('/:id/cancel', param('id').notEmpty(), async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const updated = await sql`
      UPDATE appointments 
      SET status = 'cancelled', updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `

    if (updated.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Appointment not found',
      })
    }

    const response: ApiResponse<void> = {
      success: true,
      message: 'Appointment cancelled successfully',
    }

    res.json(response)
  } catch (error) {
    console.error('Error cancelling appointment:', error)
    res.status(500).json({ success: false, error: 'Failed to cancel appointment' })
  }
})

/**
 * GET /api/appointments/slots/:doctorId/:date
 * Get available time slots for a doctor on a specific date
 */
router.get('/slots/:doctorId/:date', async (req: Request, res: Response) => {
  try {
    const { doctorId, date } = req.params

    // Get booked slots for this doctor on this date
    const bookedAppointments = await sql`
      SELECT time FROM appointments 
      WHERE doctor_id = ${Number(doctorId)} 
        AND date = ${date} 
        AND status != 'cancelled'
    `

    const bookedSlots = bookedAppointments.map(a => a.time)

    // All possible slots
    const allSlots = [
      '8:30 AM', '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM',
      '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM'
    ]

    // Filter out booked slots
    const availableSlots = allSlots.filter(slot => !bookedSlots.includes(slot))

    const response: ApiResponse<string[]> = {
      success: true,
      data: availableSlots,
    }

    res.json(response)
  } catch (error) {
    console.error('Error fetching available slots:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch available slots' })
  }
})

export default router
