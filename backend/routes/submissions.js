/**
 * Submissions API Routes
 * Handle micro-gig submission and verification
 */

import express from 'express'
import { verifyPRSubmission, mockVerifyPR, getPRDiff } from '../services/pr-verifier.service.js'
import { generateResumeBullet, validateResumeBullet } from '../services/resume-builder.service.js'
import { supabase } from '../services/supabase.service.js'

const router = express.Router()

/**
 * POST /api/submissions
 * Submit a completed micro-gig
 */
router.post('/', async (req, res) => {
    try {
        const {
            user_id,
            micro_gig_id,
            pr_url,
            commit_hash,
            explanation
        } = req.body

        // Validation
        if (!user_id || !micro_gig_id || !pr_url || !explanation) {
            return res.status(400).json({
                error: 'Missing required fields: user_id, micro_gig_id, pr_url, explanation'
            })
        }

        if (explanation.length < 50 || explanation.length > 200) {
            return res.status(400).json({
                error: 'Explanation must be between 50 and 200 characters'
            })
        }

        // Get user's GitHub username
        const { data: profile } = await supabase
            .from('profiles')
            .select('github_username')
            .eq('id', user_id)
            .single()

        if (!profile?.github_username) {
            return res.status(400).json({
                error: 'GitHub username not found. Please connect GitHub account first.'
            })
        }

        // Get micro-gig details
        const { data: microGig } = await supabase
            .from('micro_gigs')
            .select('*')
            .eq('id', micro_gig_id)
            .single()

        if (!microGig) {
            return res.status(404).json({ error: 'Micro-gig not found' })
        }

        // Check if already submitted
        const { data: existing } = await supabase
            .from('gig_submissions')
            .select('id')
            .eq('user_id', user_id)
            .eq('micro_gig_id', micro_gig_id)
            .single()

        if (existing) {
            return res.status(400).json({
                error: 'You have already submitted this micro-gig'
            })
        }

        // Verify PR (use mock for testing if no GitHub token)
        const verification = process.env.GITHUB_PERSONAL_ACCESS_TOKEN
            ? await verifyPRSubmission(
                { pr_url, commit_hash, micro_gig_id, estimated_hours: microGig.estimated_hours },
                profile.github_username
            )
            : await mockVerifyPR({ pr_url, commit_hash, micro_gig_id })

        // Save submission
        const submission = {
            user_id,
            micro_gig_id,
            pr_url,
            commit_hash: commit_hash || null,
            explanation,
            verification_status: verification.verified ? 'verified' : 'rejected',
            rejection_reason: verification.verified ? null : verification.reason,
            hours_credited: verification.verified ? verification.hours_credited : 0,
            submitted_at: new Date().toISOString(),
            verified_at: verification.verified ? new Date().toISOString() : null
        }

        const { data: savedSubmission, error: submissionError } = await supabase
            .from('gig_submissions')
            .insert(submission)
            .select()
            .single()

        if (submissionError) throw submissionError

        // If verified, generate resume bullet
        let resumeBullet = null
        if (verification.verified) {
            const bullet = generateResumeBullet(verification, microGig)
            const validation = validateResumeBullet(bullet, verification, microGig)

            if (validation.valid) {
                const { data: bulletData, error: bulletError } = await supabase
                    .from('resume_bullets')
                    .insert({
                        user_id,
                        gig_submission_id: savedSubmission.id,
                        bullet_text: bullet,
                        pr_url,
                        tech_stack: microGig.tech_stack
                    })
                    .select()
                    .single()

                if (!bulletError) {
                    resumeBullet = bulletData
                }
            }
        }

        res.json({
            success: true,
            submission: savedSubmission,
            verification,
            resume_bullet: resumeBullet
        })
    } catch (error) {
        console.error('Error submitting gig:', error)
        res.status(500).json({ error: 'Failed to submit gig' })
    }
})

/**
 * GET /api/submissions/:userId
 * Get user's submissions
 */
router.get('/:userId', async (req, res) => {
    try {
        const { userId } = req.params

        const { data: submissions, error } = await supabase
            .from('gig_submissions')
            .select(`
        *,
        micro_gigs (
          title,
          description,
          tech_stack,
          difficulty,
          repo_url
        )
      `)
            .eq('user_id', userId)
            .order('submitted_at', { ascending: false })

        if (error) throw error

        res.json({
            success: true,
            submissions: submissions || []
        })
    } catch (error) {
        console.error('Error fetching submissions:', error)
        res.status(500).json({ error: 'Failed to fetch submissions' })
    }
})

/**
 * GET /api/submissions/:userId/stats
 * Get user's submission statistics
 */
router.get('/:userId/stats', async (req, res) => {
    try {
        const { userId } = req.params

        const { data: submissions, error } = await supabase
            .from('gig_submissions')
            .select('verification_status, hours_credited')
            .eq('user_id', userId)

        if (error) throw error

        const stats = {
            total_submissions: submissions.length,
            verified: submissions.filter(s => s.verification_status === 'verified').length,
            pending: submissions.filter(s => s.verification_status === 'pending').length,
            rejected: submissions.filter(s => s.verification_status === 'rejected').length,
            total_hours: submissions.reduce((sum, s) => sum + (s.hours_credited || 0), 0)
        }

        res.json({
            success: true,
            stats
        })
    } catch (error) {
        console.error('Error fetching stats:', error)
        res.status(500).json({ error: 'Failed to fetch stats' })
    }
})

export default router
