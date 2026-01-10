/**
 * Resume Builder Service
 * Generates ATS-friendly resume bullets from verified GitHub contributions
 * CONSERVATIVE AI: No fake metrics, must be verifiable via PR link
 */

/**
 * Generate resume bullet from PR data
 * @param {Object} prData - PR verification data
 * @param {Object} microGig - Micro-gig data
 * @returns {string} - ATS-friendly resume bullet
 */
export function generateResumeBullet(prData, microGig) {
    const { pr_title, pr_status } = prData
    const { tech_stack, difficulty } = microGig

    // Extract action verb from PR title
    const actionVerb = extractActionVerb(pr_title)

    // Build bullet components
    const action = actionVerb || 'Contributed to'
    const technology = tech_stack[0] || 'open-source'
    const context = buildContext(pr_title, microGig)
    const impact = buildImpact(prData, microGig)

    // Construct bullet (max 150 chars)
    let bullet = `${action} ${technology} ${context}`

    if (impact && bullet.length + impact.length + 2 < 150) {
        bullet += `; ${impact}`
    }

    // Ensure it ends with period
    if (!bullet.endsWith('.')) {
        bullet += '.'
    }

    // Truncate if too long
    if (bullet.length > 150) {
        bullet = bullet.substring(0, 147) + '...'
    }

    return bullet
}

/**
 * Extract action verb from PR title
 */
function extractActionVerb(title) {
    const verbs = {
        'fix': 'Fixed',
        'add': 'Added',
        'implement': 'Implemented',
        'improve': 'Improved',
        'update': 'Updated',
        'refactor': 'Refactored',
        'remove': 'Removed',
        'create': 'Created',
        'enhance': 'Enhanced',
        'optimize': 'Optimized',
        'debug': 'Debugged',
        'resolve': 'Resolved'
    }

    const lowerTitle = title.toLowerCase()

    for (const [key, value] of Object.entries(verbs)) {
        if (lowerTitle.startsWith(key) || lowerTitle.includes(` ${key} `)) {
            return value
        }
    }

    return null
}

/**
 * Build context from PR and gig data
 */
function buildContext(prTitle, microGig) {
    // Clean up PR title
    let context = prTitle
        .replace(/^(fix|add|implement|improve|update|refactor|remove|create):/i, '')
        .replace(/^(fix|add|implement|improve|update|refactor|remove|create)\s+/i, '')
        .trim()

    // Lowercase first letter
    context = context.charAt(0).toLowerCase() + context.slice(1)

    // Remove trailing period if present
    context = context.replace(/\.$/, '')

    return context
}

/**
 * Build impact statement
 */
function buildImpact(prData, microGig) {
    const { pr_status } = prData

    if (pr_status === 'merged') {
        return 'contribution merged into production'
    } else if (pr_status === 'reviewed') {
        return 'code reviewed by maintainers'
    }

    return null // No impact statement for open PRs
}

/**
 * Validate resume bullet (prevent hallucinations)
 */
export function validateResumeBullet(bullet, prData, microGig) {
    const errors = []

    // Check length
    if (bullet.length > 150) {
        errors.push('Bullet exceeds 150 character limit')
    }

    // Check for fake metrics
    const fakeMetricPatterns = [
        /\d+%\s+(improvement|increase|decrease|faster|better)/i,
        /reduced.*by\s+\d+/i,
        /increased.*by\s+\d+/i,
        /\d+x\s+(faster|better|more)/i
    ]

    for (const pattern of fakeMetricPatterns) {
        if (pattern.test(bullet)) {
            errors.push('Contains potentially fabricated metrics')
        }
    }

    // Ensure tech stack is mentioned
    const hasTechStack = microGig.tech_stack.some(tech =>
        bullet.toLowerCase().includes(tech.toLowerCase())
    )

    if (!hasTechStack) {
        errors.push('Does not mention any technology from the tech stack')
    }

    // Ensure it's a complete sentence
    if (!bullet.endsWith('.')) {
        errors.push('Must end with a period')
    }

    return {
        valid: errors.length === 0,
        errors
    }
}

/**
 * Generate multiple bullet variations
 */
export function generateBulletVariations(prData, microGig) {
    const variations = []

    // Variation 1: Action-focused
    variations.push(generateResumeBullet(prData, microGig))

    // Variation 2: Technology-focused
    const techFocused = `Developed ${microGig.tech_stack.join(', ')} solution for ${prData.pr_title.toLowerCase()}.`
    if (techFocused.length <= 150) {
        variations.push(techFocused)
    }

    // Variation 3: Impact-focused (if merged)
    if (prData.pr_status === 'merged') {
        const impactFocused = `Contributed ${microGig.tech_stack[0]} improvements to open-source project; changes merged into production.`
        if (impactFocused.length <= 150) {
            variations.push(impactFocused)
        }
    }

    return variations.filter(v => v.length <= 150)
}

/**
 * Sample resume bullets for testing
 */
export function generateSampleBullet() {
    return 'Improved React authentication middleware by handling token expiry edge cases; contribution merged into open-source repository.'
}
