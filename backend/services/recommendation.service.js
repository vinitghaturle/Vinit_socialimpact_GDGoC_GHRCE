/**
 * Recommendation Engine Service
 * Matches users with relevant repos and micro-gigs based on career readiness vector
 * NO COURSES, VIDEOS, OR CERTIFICATIONS - ONLY REAL PROJECTS
 */

import { generateSampleRepos, generateSampleIssues } from './github-crawler.service.js'
import { generateSampleMicroGigs } from './micro-gig-generator.service.js'

/**
 * Generate personalized recommendations for a user
 * @param {Object} careerVector - User's career readiness vector
 * @param {Array} userSkills - User's skill levels
 * @param {string[]} preferredTech - User's preferred tech stack
 * @returns {Object} - Recommendations object
 */
export async function generateRecommendations(careerVector, userSkills, preferredTech = []) {
    // For MVP, use sample data
    // In production, this would query crawled_repos and micro_gigs tables
    const allRepos = generateSampleRepos()
    const allGigs = generateSampleMicroGigs()

    // Filter and rank repos
    const rankedRepos = rankRepositories(allRepos, careerVector, preferredTech)

    // Filter and rank micro-gigs
    const rankedGigs = rankMicroGigs(allGigs, careerVector, userSkills, preferredTech)

    // Calculate skill coverage
    const skillCoverage = calculateSkillCoverage(rankedGigs, userSkills)

    return {
        recommended_repos: rankedRepos.slice(0, 3),
        recommended_gigs: rankedGigs.slice(0, 8),
        skill_coverage: skillCoverage,
        difficulty_tier: careerVector.difficulty_tier,
        overall_readiness: careerVector.overall_readiness
    }
}

/**
 * Rank repositories based on user profile
 */
function rankRepositories(repos, careerVector, preferredTech) {
    return repos
        .map(repo => {
            let score = 0

            // Tech stack match
            const techMatch = repo.tech_stack.filter(tech =>
                preferredTech.includes(tech)
            ).length
            score += techMatch * 20

            // Maintainer activity (higher is better)
            score += repo.maintainer_activity_score * 15

            // PR merge time (faster is better)
            if (repo.avg_pr_merge_days < 7) score += 15
            else if (repo.avg_pr_merge_days < 14) score += 10
            else score += 5

            // Has contributing guide
            if (repo.has_contributing) score += 10

            // Stars (popularity, but not too important)
            if (repo.stars > 10000) score += 10
            else if (repo.stars > 1000) score += 5

            // Recent activity
            const daysSinceUpdate = (new Date() - new Date(repo.last_commit_date)) / (1000 * 60 * 60 * 24)
            if (daysSinceUpdate < 7) score += 10
            else if (daysSinceUpdate < 30) score += 5

            return { ...repo, match_score: score }
        })
        .sort((a, b) => b.match_score - a.match_score)
}

/**
 * Rank micro-gigs based on user profile
 */
function rankMicroGigs(gigs, careerVector, userSkills, preferredTech) {
    const { difficulty_tier, skill_gaps } = careerVector

    return gigs
        .map(gig => {
            let score = 0

            // Difficulty match
            if (gig.difficulty === difficulty_tier) score += 30
            else if (
                (difficulty_tier === 'beginner' && gig.difficulty === 'intermediate') ||
                (difficulty_tier === 'intermediate' && gig.difficulty === 'beginner') ||
                (difficulty_tier === 'intermediate' && gig.difficulty === 'advanced') ||
                (difficulty_tier === 'advanced' && gig.difficulty === 'intermediate')
            ) {
                score += 15 // Adjacent difficulty
            }

            // Tech stack match
            const techMatch = gig.tech_stack.filter(tech =>
                preferredTech.includes(tech)
            ).length
            score += techMatch * 20

            // Fills skill gap (MOST IMPORTANT)
            if (skill_gaps && skill_gaps.gaps) {
                const fillsGap = gig.tech_stack.some(tech =>
                    skill_gaps.gaps.some(gap => gap.skill === tech)
                )
                if (fillsGap) score += 40
            }

            // Clarity score
            score += (gig.clarity_score || 0.5) * 20

            // Time commitment match
            if (gig.estimated_hours <= 3) score += 10 // Prefer shorter for beginners

            return { ...gig, match_score: score }
        })
        .sort((a, b) => b.match_score - a.match_score)
}

/**
 * Calculate skill coverage from recommended gigs
 */
function calculateSkillCoverage(gigs, userSkills) {
    const skillMap = new Map()

    // Initialize with user skills
    userSkills.forEach(skill => {
        skillMap.set(skill.skill_name, {
            count: 0,
            total_hours: 0,
            current_level: skill.proficiency
        })
    })

    // Count coverage from gigs
    gigs.forEach(gig => {
        gig.tech_stack.forEach(tech => {
            if (skillMap.has(tech)) {
                const current = skillMap.get(tech)
                skillMap.set(tech, {
                    ...current,
                    count: current.count + 1,
                    total_hours: current.total_hours + gig.estimated_hours
                })
            } else {
                // New skill from gigs
                skillMap.set(tech, {
                    count: 1,
                    total_hours: gig.estimated_hours,
                    current_level: 'never'
                })
            }
        })
    })

    // Convert to array and calculate coverage percentage
    const coverage = Array.from(skillMap.entries())
        .map(([skill, data]) => ({
            skill,
            gig_count: data.count,
            hours: data.total_hours,
            current_level: data.current_level,
            coverage_percent: Math.min((data.count / 3) * 100, 100) // Max 3 gigs per skill = 100%
        }))
        .sort((a, b) => b.coverage_percent - a.coverage_percent)
        .slice(0, 6) // Top 6 skills

    return coverage
}

/**
 * Get next recommended gig for a user
 * (Used after completing a gig to suggest the next one)
 */
export function getNextRecommendedGig(completedGigs, careerVector, userSkills, preferredTech) {
    const allGigs = generateSampleMicroGigs()

    // Filter out completed gigs
    const completedUrls = new Set(completedGigs.map(g => g.issue_url))
    const availableGigs = allGigs.filter(gig => !completedUrls.has(gig.issue_url))

    // Rank remaining gigs
    const ranked = rankMicroGigs(availableGigs, careerVector, userSkills, preferredTech)

    return ranked[0] || null
}
