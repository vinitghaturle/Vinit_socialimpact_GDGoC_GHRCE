import express from 'express'
import * as githubService from '../services/github.service.js'
import * as supabaseService from '../services/supabase.service.js'
import * as aiService from '../services/ai.service.js'

const router = express.Router()

/**
 * POST /api/github/analyze
 * Triggers comprehensive GitHub profile analysis
 */
router.post('/analyze', async (req, res) => {
    try {
        const { userId, accessToken } = req.body

        if (!userId || !accessToken) {
            return res.status(400).json({ error: 'Missing userId or accessToken' })
        }

        // Update status to analyzing
        await supabaseService.updateAnalysisStatus(userId, 'analyzing')

        //  Step 1: Fetch GitHub user info
        const userInfo = await githubService.getAuthenticatedUser(accessToken)

        // Update profile with GitHub info
        await supabaseService.upsertProfile(userId, {
            github_username: userInfo.username,
            full_name: userInfo.name || null,
            bio: userInfo.bio || null,
            profile_photo_url: userInfo.avatarUrl
        })

        // Step 2: Fetch repositories
        const repositories = await githubService.fetchUserRepositories(accessToken)
        const storedRepos = await supabaseService.storeRepositories(userId, repositories)

        // Step 3: Analyze code for skills
        const codeData = repositories.map(repo => ({
            path: `${repo.name}/${repo.language || 'unknown'}`,
            content: '' // In production, fetch actual file contents
        }))
        const skills = await aiService.extractSkillsFromCode(codeData)
        await supabaseService.storeSkills(userId, skills)

        // Step 4: Fetch issues and PRs
        const [issues, pullRequests] = await Promise.all([
            githubService.fetchUserIssues(accessToken),
            githubService.fetchUserPullRequests(accessToken)
        ])

        // Step 5: Convert to micro-gigs
        const microGigs = []

        for (const issue of issues.slice(0, 20)) {
            const gigData = await aiService.structureIssueAsGig(issue)
            microGigs.push({
                ...gigData,
                url: issue.url,
                status: 'completed',
                completedAt: issue.closedAt,
                repositoryId: storedRepos.find(r => r.repo_name.includes(issue.repository))?.id
            })
        }

        for (const pr of pullRequests.slice(0, 20)) {
            const gigData = await aiService.structurePRAsGig(pr)
            microGigs.push({
                ...gigData,
                url: pr.url,
                status: 'merged',
                completedAt: pr.mergedAt,
                repositoryId: storedRepos.find(r => r.repo_name.includes(pr.repository))?.id
            })
        }

        await supabaseService.storeMicroGigs(userId, microGigs)

        // Mark analysis as complete
        await supabaseService.updateAnalysisStatus(userId, 'complete')

        res.json({
            success: true,
            analyzed: {
                repositories: repositories.length,
                issues: issues.length,
                pullRequests: pullRequests.length,
                skills: skills.length,
                microGigs: microGigs.length
            }
        })
    } catch (error) {
        console.error('Analysis error:', error)

        // Update status to error
        if (req.body.userId) {
            await supabaseService.updateAnalysisStatus(req.body.userId, 'error')
        }

        res.status(500).json({
            error: 'Failed to analyze GitHub profile',
            message: error.message
        })
    }
})

/**
 * GET /api/github/repositories
 * Get user's GitHub repositories
 */
router.get('/repositories/:userId', async (req, res) => {
    try {
        const { userId } = req.params

        const { data } = await supabaseService.supabase
            .from('repositories')
            .select('*')
            .eq('user_id', userId)
            .order('stars', { ascending: false })

        res.json(data || [])
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

/**
 * GET /api/github/micro-gigs
 * Get user's work experience (micro-gigs)
 */
router.get('/micro-gigs/:userId', async (req, res) => {
    try {
        const { userId } = req.params

        const { data } = await supabaseService.supabase
            .from('micro_gigs')
            .select('*, repositories(repo_name, repo_url)')
            .eq('user_id', userId)
            .order('completed_at', { ascending: false })

        res.json(data || [])
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

export default router
