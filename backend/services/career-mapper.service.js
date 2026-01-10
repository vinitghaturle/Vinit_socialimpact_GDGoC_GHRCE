/**
 * Career Mapper Service
 * Generates career readiness vectors and identifies skill gaps
 * NO COURSES, VIDEOS, OR CERTIFICATIONS - ONLY PROJECTS
 */

import { supabase } from './supabase.service.js'

// Role requirements mapping
const ROLE_REQUIREMENTS = {
    'Frontend Developer': {
        required_skills: ['JavaScript', 'React', 'HTML/CSS', 'Git'],
        recommended_skills: ['TypeScript', 'Testing', 'CI/CD'],
        project_types: ['web_app', 'component_library', 'responsive_site']
    },
    'Backend Developer': {
        required_skills: ['Node.js', 'Python', 'PostgreSQL', 'API Design', 'Git'],
        recommended_skills: ['Docker', 'Redis', 'Testing'],
        project_types: ['rest_api', 'microservice', 'database_design']
    },
    'Data / ML Engineer': {
        required_skills: ['Python', 'Pandas', 'NumPy', 'Git'],
        recommended_skills: ['TensorFlow', 'PyTorch', 'SQL'],
        project_types: ['data_pipeline', 'ml_model', 'data_analysis']
    },
    'Cloud / DevOps Engineer': {
        required_skills: ['Docker', 'Kubernetes', 'AWS', 'Git', 'CI/CD'],
        recommended_skills: ['Terraform', 'Monitoring', 'Testing'],
        project_types: ['infrastructure', 'deployment_automation', 'monitoring_setup']
    },
    'Mobile Developer': {
        required_skills: ['React Native', 'Swift', 'Kotlin', 'Git'],
        recommended_skills: ['Testing', 'CI/CD', 'API Integration'],
        project_types: ['mobile_app', 'cross_platform_app']
    },
    'Full Stack Developer': {
        required_skills: ['JavaScript', 'React', 'Node.js', 'PostgreSQL', 'Git'],
        recommended_skills: ['TypeScript', 'Docker', 'Testing', 'CI/CD'],
        project_types: ['full_stack_app', 'saas_mvp', 'api_with_frontend']
    }
}

/**
 * Calculate skill depth score
 * never = 0, academic = 0.25, small_projects = 0.5, production = 1.0
 */
function calculateSkillDepthScore(skillLevels) {
    const weights = {
        never: 0,
        academic: 0.25,
        small_projects: 0.5,
        production: 1.0
    }

    if (skillLevels.length === 0) return 0

    const totalScore = skillLevels.reduce((sum, skill) => {
        return sum + (weights[skill.proficiency] || 0)
    }, 0)

    return totalScore / skillLevels.length
}

/**
 * Calculate time availability score
 */
function calculateTimeAvailabilityScore(hoursPerWeek) {
    if (hoursPerWeek < 5) return 0.25
    if (hoursPerWeek < 10) return 0.5
    if (hoursPerWeek < 20) return 0.75
    return 1.0
}

/**
 * Identify skill gaps for a target role
 */
function identifySkillGaps(userSkills, targetRole) {
    const requirements = ROLE_REQUIREMENTS[targetRole]
    if (!requirements) return []

    const userSkillSet = new Set(userSkills.map(s => s.skill_name))
    const gaps = []

    // Check required skills
    for (const requiredSkill of requirements.required_skills) {
        if (!userSkillSet.has(requiredSkill)) {
            gaps.push({
                skill: requiredSkill,
                type: 'missing',
                priority: 'high'
            })
        } else {
            const userSkill = userSkills.find(s => s.skill_name === requiredSkill)
            if (userSkill.proficiency === 'never' || userSkill.proficiency === 'academic') {
                gaps.push({
                    skill: requiredSkill,
                    type: 'weak',
                    priority: 'high',
                    current_level: userSkill.proficiency
                })
            }
        }
    }

    // Check recommended skills
    for (const recSkill of requirements.recommended_skills) {
        if (!userSkillSet.has(recSkill)) {
            gaps.push({
                skill: recSkill,
                type: 'missing',
                priority: 'medium'
            })
        }
    }

    return gaps
}

/**
 * Determine difficulty tier based on overall readiness
 */
function determineDifficultyTier(overallReadiness) {
    if (overallReadiness < 0.33) return 'beginner'
    if (overallReadiness < 0.66) return 'intermediate'
    return 'advanced'
}

/**
 * Generate career readiness vector
 */
export async function generateCareerReadinessVector(userId, targetRole) {
    try {
        // Fetch user's skill levels
        const { data: skillLevels, error: skillError } = await supabase
            .from('skill_levels')
            .select('*')
            .eq('user_id', userId)

        if (skillError) throw skillError

        // Fetch career profile
        const { data: profile, error: profileError } = await supabase
            .from('career_profiles')
            .select('*')
            .eq('id', userId)
            .single()

        if (profileError) throw profileError

        // Calculate scores
        const skillDepthScore = calculateSkillDepthScore(skillLevels)
        const timeAvailabilityScore = calculateTimeAvailabilityScore(profile.hours_per_week)
        const overallReadiness = (skillDepthScore * 0.7) + (timeAvailabilityScore * 0.3)

        // Identify gaps
        const skillGaps = identifySkillGaps(skillLevels, targetRole)

        // Determine tier
        const difficultyTier = determineDifficultyTier(overallReadiness)

        // Get recommended project types
        const projectTypes = ROLE_REQUIREMENTS[targetRole]?.project_types || []

        // Store vector
        const vector = {
            user_id: userId,
            target_role: targetRole,
            skill_depth_score: skillDepthScore,
            time_availability_score: timeAvailabilityScore,
            overall_readiness: overallReadiness,
            difficulty_tier: difficultyTier,
            skill_gaps: JSON.stringify({
                gaps: skillGaps,
                recommended_project_types: projectTypes
            })
        }

        const { data, error } = await supabase
            .from('career_readiness_vectors')
            .insert(vector)
            .select()
            .single()

        if (error) throw error

        return {
            ...data,
            skill_gaps: JSON.parse(data.skill_gaps)
        }
    } catch (error) {
        console.error('Error generating career readiness vector:', error)
        throw error
    }
}

/**
 * Get recommendations structure (NO COURSES/VIDEOS)
 * ONLY projects, tasks, and issues
 */
export async function getCareerRecommendations(userId) {
    try {
        // Get latest readiness vector
        const { data: vector, error } = await supabase
            .from('career_readiness_vectors')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false })
            .limit(1)
            .single()

        if (error) throw error

        const skillGaps = typeof vector.skill_gaps === 'string'
            ? JSON.parse(vector.skill_gaps)
            : vector.skill_gaps

        return {
            difficulty_tier: vector.difficulty_tier,
            skill_gaps: skillGaps.gaps || [],
            recommended_project_types: skillGaps.recommended_project_types || [],
            overall_readiness: vector.overall_readiness,
            skill_depth_score: vector.skill_depth_score,
            time_availability_score: vector.time_availability_score
        }
    } catch (error) {
        console.error('Error getting career recommendations:', error)
        throw error
    }
}
