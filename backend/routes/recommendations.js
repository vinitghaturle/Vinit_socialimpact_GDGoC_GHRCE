/**
 * Recommendations API Routes
 * Provides personalized project and micro-gig recommendations
 */

import express from 'express'
import { generateCareerReadinessVector, getCareerRecommendations } from '../services/career-mapper.service.js'
import { generateRecommendations } from '../services/recommendation.service.js'
import { supabase } from '../services/supabase.service.js'

const router = express.Router()

/**
 * GET /api/recommendations/:userId
 * Get personalized recommendations for a user
 */
router.get('/:userId', async (req, res) => {
    try {
        const { userId } = req.params

        // Get career profile
        const { data: profile, error: profileError } = await supabase
            .from('career_profiles')
            .select('*')
            .eq('id', userId)
            .single()

        if (profileError) {
            return res.status(404).json({ error: 'Career profile not found' })
        }

        // Get skill levels
        const { data: skills, error: skillsError } = await supabase
            .from('skill_levels')
            .select('*')
            .eq('user_id', userId)

        if (skillsError) throw skillsError

        // Get or generate career readiness vector
        let { data: vector, error: vectorError } = await supabase
            .from('career_readiness_vectors')
            .select('*')
            .eq('user_id', userId)
            .eq('target_role', profile.target_role_1)
            .order('created_at', { ascending: false })
            .limit(1)
            .single()

        // If no vector exists, generate one
        if (vectorError || !vector) {
            vector = await generateCareerReadinessVector(userId, profile.target_role_1)
        }

        // Parse skill_gaps if it's a string
        if (typeof vector.skill_gaps === 'string') {
            vector.skill_gaps = JSON.parse(vector.skill_gaps)
        }

        // Generate recommendations
        const recommendations = await generateRecommendations(
            vector,
            skills || [],
            profile.preferred_tech_stack || []
        )

        res.json({
            success: true,
            data: recommendations,
            user_profile: {
                user_type: profile.user_type,
                target_roles: [profile.target_role_1, profile.target_role_2].filter(Boolean),
                hours_per_week: profile.hours_per_week,
                goal: profile.goal
            }
        })
    } catch (error) {
        console.error('Error generating recommendations:', error)
        res.status(500).json({ error: 'Failed to generate recommendations' })
    }
})

/**
 * POST /api/recommendations/:userId/refresh
 * Regenerate career readiness vector and recommendations
 */
router.post('/:userId/refresh', async (req, res) => {
    try {
        const { userId } = req.params

        // Get career profile
        const { data: profile, error: profileError } = await supabase
            .from('career_profiles')
            .select('*')
            .eq('id', userId)
            .single()

        if (profileError) {
            return res.status(404).json({ error: 'Career profile not found' })
        }

        // Regenerate vector for both target roles
        const vectors = []

        if (profile.target_role_1) {
            const vector1 = await generateCareerReadinessVector(userId, profile.target_role_1)
            vectors.push(vector1)
        }

        if (profile.target_role_2) {
            const vector2 = await generateCareerReadinessVector(userId, profile.target_role_2)
            vectors.push(vector2)
        }

        res.json({
            success: true,
            message: 'Career readiness vectors regenerated',
            vectors: vectors.length
        })
    } catch (error) {
        console.error('Error refreshing recommendations:', error)
        res.status(500).json({ error: 'Failed to refresh recommendations' })
    }
})

export default router
