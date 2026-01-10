/**
 * Resume Bullets API Route
 * Fetch user's resume bullets
 */

import express from 'express'
import { supabase } from '../services/supabase.service.js'

const router = express.Router()

/**
 * GET /api/profile/:userId/resume-bullets
 * Get user's resume bullets
 */
router.get('/:userId/resume-bullets', async (req, res) => {
    try {
        const { userId } = req.params

        const { data: bullets, error } = await supabase
            .from('resume_bullets')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false })

        if (error) throw error

        res.json({
            success: true,
            bullets: bullets || []
        })
    } catch (error) {
        console.error('Error fetching resume bullets:', error)
        res.status(500).json({ error: 'Failed to fetch resume bullets' })
    }
})

export default router
