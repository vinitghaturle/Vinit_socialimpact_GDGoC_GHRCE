import express from 'express'
import * as supabaseService from '../services/supabase.service.js'

const router = express.Router()

/**
 * GET /api/profile/:userId
 * Get user profile
 */
router.get('/:userId', async (req, res) => {
    try {
        const { userId } = req.params
        const profile = await supabaseService.getProfile(userId)
        res.json(profile)
    } catch (error) {
        res.status(404).json({ error: 'Profile not found' })
    }
})

/**
 * PUT /api/profile/:userId
 * Update user profile
 */
router.put('/:userId', async (req, res) => {
    try {
        const { userId } = req.params
        const profileData = req.body

        const updatedProfile = await supabaseService.upsertProfile(userId, profileData)
        res.json(updatedProfile)
    } catch (error) {
        res.status(500).json({ error: 'Failed to update profile' })
    }
})

/**
 * GET /api/profile/:userId/skills
 * Get user's extracted skills
 */
router.get('/:userId/skills', async (req, res) => {
    try {
        const { userId } = req.params

        const { data } = await supabaseService.supabase
            .from('skills')
            .select('*')
            .eq('user_id', userId)
            .order('evidence_count', { ascending: false })

        res.json(data || [])
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

/**
 * GET /api/profile/:userId/timeline
 * Get user's work timeline
 */
router.get('/:userId/timeline', async (req, res) => {
    try {
        const { userId } = req.params
        const timeline = await supabaseService.getWorkTimeline(userId)
        res.json(timeline)
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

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
