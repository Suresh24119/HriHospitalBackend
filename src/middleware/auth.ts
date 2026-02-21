import { Request, Response, NextFunction } from 'express'
import sql from '../db/connection'

// Admin authentication middleware using database
export const adminAuth = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Basic ')) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required',
    })
  }

  try {
    const base64Credentials = authHeader.split(' ')[1]
    const credentials = Buffer.from(base64Credentials, 'base64').toString('ascii')
    const [username, password] = credentials.split(':')

    // Query database for admin user
    const admins = await sql`
      SELECT * FROM admins 
      WHERE username = ${username} AND password = ${password} AND is_active = true
      LIMIT 1
    `

    if (admins.length > 0) {
      // Add user to request for potential use in routes
      (req as any).admin = admins[0]
      next()
    } else {
      res.status(401).json({
        success: false,
        error: 'Invalid credentials',
      })
    }
  } catch (error) {
    console.error('Auth error:', error)
    res.status(401).json({
      success: false,
      error: 'Authentication failed',
    })
  }
}
