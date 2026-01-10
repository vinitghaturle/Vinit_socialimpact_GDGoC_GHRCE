import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
    console.warn('⚠️  Supabase credentials not configured')
}

// Use service role key for backend (bypasses RLS)
export const supabase = createClient(
    supabaseUrl || 'https://placeholder.supabase.co',
    supabaseServiceKey || 'placeholder-key'
)

/**
 * Create or update user profile
 */
export async function upsertProfile(userId, profileData) {
    const { data, error } = await supabase
        .from('profiles')
        .upsert({
            id: userId,
            ...profileData,
            updated_at: new Date().toISOString()
        })
        .select()
        .single()

    if (error) throw error
    return data
}

/**
 * Get user profile by ID
 */
export async function getProfile(userId) {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

    if (error) throw error
    return data
}

/**
 * Update analysis status
 */
export async function updateAnalysisStatus(userId, status) {
    const { error } = await supabase
        .from('profiles')
        .update({ analysis_status: status })
        .eq('id', userId)

    if (error) throw error
}

/**
 * Store GitHub repositories
 */
export async function storeRepositories(userId, repositories) {
    const repoData = repositories.map(repo => ({
        user_id: userId,
        repo_name: repo.name,
        repo_url: repo.url,
        repo_description: repo.description,
        language: repo.language,
        stars: repo.stars,
        forks: repo.forks,
        contributions_count: repo.contributions || 0,
        first_commit_date: repo.firstCommit,
        last_commit_date: repo.lastCommit
    }))

    const { data, error } = await supabase
        .from('repositories')
        .upsert(repoData, { onConflict: 'repo_url' })
        .select()

    if (error) throw error
    return data
}

/**
 * Store micro-gigs (issues/PRs as work experience)
 */
export async function storeMicroGigs(userId, gigs) {
    const gigData = gigs.map(gig => ({
        user_id: userId,
        repository_id: gig.repositoryId,
        gig_type: gig.type,
        title: gig.title,
        description: gig.description,
        github_url: gig.url,
        status: gig.status,
        completed_at: gig.completedAt,
        resume_bullet: gig.resumeBullet,
        ai_confidence_score: gig.confidence
    }))

    const { data, error } = await supabase
        .from('micro_gigs')
        .upsert(gigData, { onConflict: 'github_url' })
        .select()

    if (error) throw error
    return data
}

/**
 * Store extracted skills
 */
export async function storeSkills(userId, skills) {
    const skillData = skills.map(skill => ({
        user_id: userId,
        skill_name: skill.name,
        skill_category: skill.category,
        confidence_score: skill.confidence,
        evidence_count: skill.evidenceCount || 1
    }))

    const { data, error } = await supabase
        .from('skills')
        .upsert(skillData, { onConflict: 'user_id,skill_name' })
        .select()

    if (error) throw error
    return data
}

/**
 * Get user's work timeline
 */
export async function getWorkTimeline(userId) {
    const { data, error } = await supabase
        .from('work_timeline')
        .select('*, repositories(repo_name), micro_gigs(title)')
        .eq('user_id', userId)
        .order('event_date', { ascending: false })
        .limit(100)

    if (error) throw error
    return data
}
