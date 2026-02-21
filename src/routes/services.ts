import { Router, Request, Response } from 'express'
import sql from '../db/connection'
import { ApiResponse } from '../types'

const router = Router()

/**
 * GET /api/services
 * Get all services
 */
router.get('/', async (req: Request, res: Response) => {
    try {
        const services = await sql`SELECT * FROM services ORDER BY name ASC`

        const sanitizedServices = services.map((s: any) => ({
            ...s,
            icon: s.icon?.replace('via.placeholder.com', 'placehold.co')
        }))

        const response: ApiResponse<any> = {
            success: true,
            data: sanitizedServices,
        }

        res.json(response)
    } catch (error) {
        console.error('Error fetching services:', error)
        res.status(500).json({ success: false, error: 'Failed to fetch services' })
    }
})

/**
 * GET /api/services/:id
 * Get service by ID
 */
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const { id } = req.params
        const service = await sql`SELECT * FROM services WHERE id = ${id}`

        if (service.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Service not found',
            })
        }

        const response: ApiResponse<any> = {
            success: true,
            data: service[0],
        }

        res.json(response)
    } catch (error) {
        console.error('Error fetching service:', error)
        res.status(500).json({ success: false, error: 'Failed to fetch service' })
    }
})

export default router
