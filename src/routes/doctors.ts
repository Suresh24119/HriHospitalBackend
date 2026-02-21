import { Router, Request, Response } from 'express'
import { query, param } from 'express-validator'
import sql from '../db/connection'
import { ApiResponse, Doctor } from '../types'

const router = Router()

/**
 * GET /api/doctors
 * Get all doctors with optional filters
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const { search, department, sortBy } = req.query

    let doctors = await sql`SELECT * FROM doctors`

    // Transform snake_case to camelCase for frontend compatibility
    // and replace brittle placeholder URLs with reliable Unsplash images
    doctors = doctors.map((d: any) => ({
      ...d,
      badgeColor: d.badge_color,
      img: d.img?.includes('placeholder.com') || d.img?.includes('placehold.co')
        ? 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=400'
        : d.img
    }))

    // Search filter
    if (search && typeof search === 'string') {
      const searchLower = search.toLowerCase()
      doctors = doctors.filter(
        d => d.name.toLowerCase().includes(searchLower) ||
          d.specialty.toLowerCase().includes(searchLower) ||
          d.dept.toLowerCase().includes(searchLower)
      )
    }

    // Department filter
    if (department && department !== 'All') {
      doctors = doctors.filter(d => d.dept === department)
    }

    // Sort
    if (sortBy) {
      switch (sortBy) {
        case 'rating':
          doctors.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating))
          break
        case 'experience':
          doctors.sort((a, b) => b.exp - a.exp)
          break
        case 'name':
          doctors.sort((a, b) => a.name.localeCompare(b.name))
          break
      }
    }

    const response: ApiResponse<any> = {
      success: true,
      data: doctors,
    }

    res.json(response)
  } catch (error) {
    console.error('Error fetching doctors:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch doctors' })
  }
})

/**
 * GET /api/doctors/:id
 * Get doctor by ID
 */
router.get('/:id', param('id').isInt(), async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id)
    const doctor = await sql`SELECT * FROM doctors WHERE id = ${id}`

    if (doctor.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Doctor not found',
      })
    }

    // Transform snake_case to camelCase for frontend compatibility
    const transformedDoctor = {
      ...doctor[0],
      badgeColor: doctor[0].badge_color,
      img: doctor[0].img?.includes('placeholder.com') || doctor[0].img?.includes('placehold.co')
        ? 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=400'
        : doctor[0].img
    }

    const response: ApiResponse<any> = {
      success: true,
      data: transformedDoctor,
    }

    res.json(response)
  } catch (error) {
    console.error('Error fetching doctor:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch doctor' })
  }
})

/**
 * GET /api/doctors/department/:name
 * Get doctors by department
 */
router.get('/department/:name', async (req: Request, res: Response) => {
  try {
    const { name } = req.params
    let deptDoctors = await sql`SELECT * FROM doctors WHERE dept = ${name}`

    // Transform snake_case to camelCase for frontend compatibility
    deptDoctors = deptDoctors.map((d: any) => ({
      ...d,
      badgeColor: d.badge_color,
      img: d.img?.includes('placeholder.com') || d.img?.includes('placehold.co')
        ? 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=400'
        : d.img
    }))

    const response: ApiResponse<any> = {
      success: true,
      data: deptDoctors,
    }

    res.json(response)
  } catch (error) {
    console.error('Error fetching doctors by department:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch doctors' })
  }
})

/**
 * GET /api/doctors/search/:query
 * Search doctors
 */
router.get('/search/:query', async (req: Request, res: Response) => {
  try {
    const { query } = req.params
    const searchLower = `%${query.toLowerCase()}%`

    let results = await sql`
      SELECT * FROM doctors 
      WHERE LOWER(name) LIKE ${searchLower}
         OR LOWER(specialty) LIKE ${searchLower}
         OR LOWER(dept) LIKE ${searchLower}
    `

    // Transform snake_case to camelCase for frontend compatibility
    results = results.map((d: any) => ({
      ...d,
      badgeColor: d.badge_color,
      img: d.img?.includes('placeholder.com') || d.img?.includes('placehold.co')
        ? 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=400'
        : d.img
    }))

    const response: ApiResponse<any> = {
      success: true,
      data: results,
    }

    res.json(response)
  } catch (error) {
    console.error('Error searching doctors:', error)
    res.status(500).json({ success: false, error: 'Failed to search doctors' })
  }
})

export default router
