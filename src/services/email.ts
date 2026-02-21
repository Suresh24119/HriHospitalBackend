import nodemailer from 'nodemailer'

// Create email transporter
// For production, use real SMTP credentials
// For development, we'll use a test account or console logging
const createTransporter = () => {
  // Check if we have email credentials in environment
  if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT || '587'),
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    })
  }

  // For development: log to console instead of sending real emails
  return nodemailer.createTransport({
    streamTransport: true,
    newline: 'unix',
    buffer: true,
  })
}

const transporter = createTransporter()

export interface ContactEmailData {
  name: string
  email: string
  phone?: string
  dept?: string
  message: string
}

export interface AppointmentEmailData {
  patientName: string
  patientEmail: string
  doctorName: string
  serviceName: string
  date: string
  time: string
  confirmationNumber: string
}

/**
 * Send automatic reply to contact form submission
 */
export async function sendContactAutoReply(data: ContactEmailData): Promise<void> {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'Hari Urology and Kidney Hospital <noreply@hariurology.com>',
      to: data.email,
      subject: 'Thank You for Contacting Hari Urology and Kidney Hospital',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.7; color: #333; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; }
            .header { background: linear-gradient(135deg, #0056b2 0%, #003d80 100%); color: white; padding: 30px 30px 20px; text-align: center; border-radius: 10px 10px 0 0; }
            .header h1 { margin: 0; font-size: 20px; }
            .header p { margin: 8px 0 0; font-size: 13px; opacity: 0.85; }
            .content { background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px; }
            .message-body { background: white; padding: 24px; border-radius: 8px; margin: 20px 0; line-height: 1.8; font-size: 15px; color: #1e293b; }
            .urgent-box { background: #eff6ff; border-left: 4px solid #0056b2; padding: 16px 20px; border-radius: 6px; margin: 20px 0; }
            .urgent-box .phone { font-size: 22px; font-weight: bold; color: #0056b2; margin: 6px 0; }
            .footer { text-align: center; color: #94a3b8; font-size: 11px; margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Hari Urology and Kidney Hospital</h1>
              <p>Deesa, Gujarat &nbsp;|&nbsp; Compassionate Urological Care</p>
            </div>
            <div class="content">
              <div class="message-body">
                <p>Dear ${data.name},</p>
                <p>Thank you for reaching out to <strong>Hari Urology and Kidney Hospital, Deesa</strong>.</p>
                <p>We have received your message and our team will get back to you as soon as possible.</p>
              </div>
              <div class="urgent-box">
                <p style="margin: 0; font-weight: 600; color: #0056b2;">📞 If your concern is urgent, please call us immediately at:</p>
                <div class="phone">+91 98292 50376</div>
                <p style="margin: 4px 0 0; font-size: 13px; color: #475569;">Emergency services are available 24/7.</p>
              </div>
              <p style="color: #475569; font-size: 14px;">This is an automated acknowledgment. Please do not reply to this email.</p>
              <p style="margin-top: 24px;">Warm regards,<br><strong>Hari Urology and Kidney Hospital</strong><br><span style="color: #64748b; font-size: 13px;">Deesa, Gujarat</span></p>
            </div>
            <div class="footer">
              <p>Hari Urology and Kidney Hospital | Deesa, Gujarat</p>
              <p>+91 98292 50376 &nbsp;|&nbsp; hariurologyandkidney1008@gmail.com &nbsp;|&nbsp; Emergency: 24/7</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `Dear ${data.name},

Thank you for reaching out to Hari Urology and Kidney Hospital, Deesa.

We have received your message and our team will get back to you as soon as possible.

If your concern is urgent, please call us immediately at:
+91 98292 50376

Emergency services are available 24/7.

Warm regards,
Hari Urology and Kidney Hospital
Deesa, Gujarat

---
This is an automated message. Please do not reply to this email.
      `.trim(),
    }

    const info = await transporter.sendMail(mailOptions)

    // Log email info
    if (process.env.NODE_ENV === 'development') {
      console.log('📧 Auto-reply email sent to:', data.email)
      if (info.messageId) {
        console.log('Message ID:', info.messageId)
      }
    }
  } catch (error) {
    console.error('❌ Error sending auto-reply email:', error)
    // Don't throw error - we don't want to fail the contact form submission if email fails
  }
}

/**
 * Send appointment confirmation email
 */
export async function sendAppointmentConfirmation(data: AppointmentEmailData): Promise<void> {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'Hari Urology and Kidney Hospital <noreply@hariurology.com>',
      to: data.patientEmail,
      subject: `Appointment Confirmed - ${data.confirmationNumber} | Hari Urology and Kidney Hospital`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.7; color: #333; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; }
            .header { background: linear-gradient(135deg, #0056b2 0%, #003d80 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .ribbon { display: inline-block; background: #10b981; padding: 6px 18px; border-radius: 20px; font-size: 13px; font-weight: bold; margin-top: 10px; }
            .content { background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px; }
            .greeting { font-size: 16px; margin-bottom: 20px; }
            .reply-body { background: white; padding: 24px; border-radius: 8px; border-left: 4px solid #10b981; font-size: 15px; line-height: 1.8; color: #1e293b; white-space: pre-line; }
            .appt-box { background: white; border: 2px solid #0056b2; border-radius: 8px; margin: 20px 0; overflow: hidden; }
            .appt-box-title { background: #0056b2; color: white; padding: 10px 20px; font-weight: bold; font-size: 13px; }
            .detail-row { display: flex; justify-content: space-between; padding: 10px 20px; border-bottom: 1px solid #f1f5f9; font-size: 14px; }
            .detail-row:last-child { border-bottom: none; }
            .label { color: #64748b; }
            .value { color: #1e293b; font-weight: bold; }
            .conf-num { color: #0056b2; font-size: 18px; font-weight: bold; }
            .info-box { background: #eff6ff; border-left: 4px solid #0056b2; padding: 14px 18px; border-radius: 6px; margin: 16px 0; font-size: 14px; }
            .footer { text-align: center; color: #94a3b8; font-size: 11px; margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0; font-size: 20px;">Hari Urology and Kidney Hospital</h1>
              <p style="margin: 6px 0 0; font-size: 13px; opacity: 0.85;">Deesa, Gujarat &nbsp;|&nbsp; Compassionate Urological Care</p>
              <div class="ribbon">✅ Appointment Confirmed</div>
            </div>
            <div class="content">
              <p class="greeting">Dear <strong>${data.patientName}</strong>,</p>
              <div class="reply-body">Thank you for reaching out to Hari Urology and Kidney Hospital, Deesa.

We have received your message and our team will get back to you as soon as possible.

If your concern is urgent, please call us immediately at:
<strong>+91 98292 50376</strong>

Emergency services are available 24/7.</div>

              <div class="appt-box">
                <div class="appt-box-title">📋 YOUR APPOINTMENT DETAILS</div>
                <div class="detail-row"><span class="label">Doctor</span><span class="value">${data.doctorName}</span></div>
                <div class="detail-row"><span class="label">Service</span><span class="value">${data.serviceName}</span></div>
                <div class="detail-row"><span class="label">Date</span><span class="value">${data.date}</span></div>
                <div class="detail-row"><span class="label">Time</span><span class="value">${data.time}</span></div>
                <div class="detail-row"><span class="label">Confirmation #</span><span class="value conf-num">${data.confirmationNumber}</span></div>
              </div>

              <div class="info-box">
                📍 <strong>Location:</strong> Hari Urology and Kidney Hospital, Deesa, Gujarat<br>
                ⏰ Please arrive <strong>15 minutes early</strong> for check-in.
              </div>

              <p style="margin-top: 24px;">Warm regards,<br><strong>Hari Urology and Kidney Hospital</strong><br><span style="color: #64748b; font-size: 13px;">Deesa, Gujarat</span></p>
            </div>
            <div class="footer">
              <p>Hari Urology and Kidney Hospital | Deesa, Gujarat</p>
              <p>+91 98292 50376 &nbsp;|&nbsp; hariurologyandkidney1008@gmail.com &nbsp;|&nbsp; Emergency: 24/7</p>
              <p>This is an automated message. Please do not reply to this email.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    }

    const info = await transporter.sendMail(mailOptions)

    if (process.env.NODE_ENV === 'development') {
      console.log('📧 Appointment confirmation sent to:', data.patientEmail)
      if (info.messageId) {
        console.log('Message ID:', info.messageId)
      }
    }
  } catch (error) {
    console.error('❌ Error sending appointment confirmation:', error)
  }
}
