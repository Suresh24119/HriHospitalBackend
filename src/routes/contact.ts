import { Router, Request, Response } from 'express'
import { body, validationResult } from 'express-validator'
import { v4 as uuidv4 } from 'uuid'
import sql from '../db/connection'
import { ContactForm, ContactMessage, ApiResponse } from '../types'
import { sendContactAutoReply } from '../services/email'

const router = Router()

// Validation middleware
const validateContact = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('message').trim().notEmpty().withMessage('Message is required'),
]

/**
 * POST /api/contact
 * Submit contact form
 */
router.post('/', validateContact, async (req: Request, res: Response) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors.array(),
    })
  }

  try {
    const messageId = uuidv4()
    
    await sql`
      INSERT INTO contact_messages (
        id, name, email, phone, dept, message, status
      ) VALUES (
        ${messageId},
        ${req.body.name},
        ${req.body.email},
        ${req.body.phone || ''},
        ${req.body.dept || ''},
        ${req.body.message},
        'unread'
      )
    `

    console.log('Contact form received:', messageId)

    // Send automatic reply email
    await sendContactAutoReply({
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      dept: req.body.dept,
      message: req.body.message,
    })

    const response: ApiResponse<void> = {
      success: true,
      message: 'Thank you for contacting us! We will get back to you within 24 hours.',
    }

    res.json(response)
  } catch (error) {
    console.error('Error saving contact message:', error)
    res.status(500).json({ success: false, error: 'Failed to submit contact form' })
  }
})

/**
 * POST /api/contact/newsletter
 * Subscribe to newsletter
 */
router.post('/newsletter', [
  body('email').isEmail().withMessage('Valid email is required'),
], (req: Request, res: Response) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors.array(),
    })
  }

  const { email } = req.body

  // In production, add to newsletter service
  console.log('Newsletter subscription:', email)

  const response: ApiResponse<void> = {
    success: true,
    message: 'Successfully subscribed to newsletter!',
  }

  res.json(response)
})

export default router
