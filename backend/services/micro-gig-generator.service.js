/**
 * Micro-Gig Generator Service
 * Converts GitHub issues into structured 2-4 hour micro-gigs
 * STRICT: AI helps structure, but output must be deterministic and reviewable
 */

import { calculateClarityScore, estimateIssueHours } from './github-crawler.service.js'

/**
 * Convert a GitHub issue to a micro-gig
 * @param {Object} issue - GitHub issue object
 * @param {Object} repoData - Repository metadata
 * @returns {Object} - Structured micro-gig
 */
export function issueToMicroGig(issue, repoData) {
    const clarityScore = calculateClarityScore(issue.body)
    const estimatedHours = estimateIssueHours(issue)
    const difficulty = determineDifficulty(issue, repoData)

    // Extract tech stack from repo and issue
    const techStack = extractTechStack(issue, repoData)

    // Generate deliverables from issue description
    const deliverables = generateDeliverables(issue)

    // Standard PR requirements
    const prRequirements = generatePRRequirements(issue, repoData)

    return {
        issue_id: issue.number,
        title: issue.title,
        description: truncateDescription(issue.body, 500),
        tech_stack: techStack,
        difficulty,
        estimated_hours: estimatedHours,
        deliverables,
        pr_requirements: prRequirements,
        repo_url: repoData.url,
        issue_url: issue.url,
        clarity_score: clarityScore,
        is_active: true
    }
}

/**
 * Determine difficulty tier from issue and repo data
 */
function determineDifficulty(issue, repoData) {
    const { labels, body } = issue

    // Good first issue = beginner
    if (labels.some(l => l.toLowerCase().includes('good first issue'))) {
        return 'beginner'
    }

    // Documentation = beginner
    if (labels.some(l => l.toLowerCase().includes('documentation'))) {
        return 'beginner'
    }

    // Bug with clear reproduction = intermediate
    if (labels.some(l => l.toLowerCase().includes('bug')) && body.includes('Steps')) {
        return 'intermediate'
    }

    // Feature/enhancement = intermediate to advanced
    if (labels.some(l => l.toLowerCase().includes('feature') || l.toLowerCase().includes('enhancement'))) {
        return body && body.length > 500 ? 'advanced' : 'intermediate'
    }

    return 'beginner' // Default
}

/**
 * Extract tech stack from issue and repo
 */
function extractTechStack(issue, repoData) {
    const techSet = new Set()

    // Add repo language
    if (repoData.language) {
        techSet.add(repoData.language)
    }

    // Add from repo tech_stack
    if (repoData.tech_stack) {
        repoData.tech_stack.forEach(tech => techSet.add(tech))
    }

    // Extract from labels
    const techLabels = {
        'typescript': 'TypeScript',
        'javascript': 'JavaScript',
        'react': 'React',
        'vue': 'Vue',
        'angular': 'Angular',
        'node': 'Node.js',
        'python': 'Python',
        'django': 'Django',
        'flask': 'Flask',
        'docker': 'Docker',
        'kubernetes': 'Kubernetes'
    }

    issue.labels.forEach(label => {
        const lower = label.toLowerCase()
        for (const [key, value] of Object.entries(techLabels)) {
            if (lower.includes(key)) {
                techSet.add(value)
            }
        }
    })

    return Array.from(techSet).slice(0, 4)
}

/**
 * Generate deliverables from issue description
 */
function generateDeliverables(issue) {
    const deliverables = []
    const { title, body, labels } = issue

    // For bugs
    if (labels.some(l => l.toLowerCase().includes('bug'))) {
        deliverables.push('Fix the reported bug')
        deliverables.push('Add or update tests to prevent regression')
        if (body && body.includes('Steps')) {
            deliverables.push('Verify fix using reproduction steps')
        }
    }

    // For documentation
    else if (labels.some(l => l.toLowerCase().includes('documentation'))) {
        deliverables.push('Update documentation as described')
        deliverables.push('Ensure examples are accurate and working')
    }

    // For features
    else if (labels.some(l => l.toLowerCase().includes('feature'))) {
        deliverables.push('Implement the requested feature')
        deliverables.push('Add tests for new functionality')
        deliverables.push('Update relevant documentation')
    }

    // Generic
    else {
        deliverables.push('Address the issue as described')
        deliverables.push('Follow project contribution guidelines')
    }

    return deliverables
}

/**
 * Generate PR requirements
 */
function generatePRRequirements(issue, repoData) {
    const requirements = [
        'Reference this issue in PR description',
        'Follow code style guidelines'
    ]

    // If repo has contributing guide
    if (repoData.has_contributing) {
        requirements.push('Read and follow CONTRIBUTING.md')
    }

    // Test requirements
    if (!issue.labels.some(l => l.toLowerCase().includes('documentation'))) {
        requirements.push('Include tests if applicable')
    }

    // Sign-off for some repos
    if (repoData.full_name && (
        repoData.full_name.includes('linux') ||
        repoData.full_name.includes('kernel')
    )) {
        requirements.push('Sign-off commits (DCO)')
    }

    return requirements
}

/**
 * Truncate description to max length
 */
function truncateDescription(text, maxLength) {
    if (!text) return ''
    if (text.length <= maxLength) return text

    return text.substring(0, maxLength).trim() + '...'
}

/**
 * Batch convert multiple issues to micro-gigs
 */
export function batchConvertIssues(issues, repoData) {
    return issues
        .map(issue => issueToMicroGig(issue, repoData))
        .filter(gig => gig.clarity_score >= 0.3) // Only accept clear issues
        .sort((a, b) => b.clarity_score - a.clarity_score) // Best first
}

/**
 * Generate sample micro-gigs for testing
 * NOTE: These point to real repositories' good first issue pages
 */
export function generateSampleMicroGigs() {
    return [
        {
            title: 'Contribute to Next.js - React Framework',
            description: 'Help improve the Next.js framework by tackling beginner-friendly issues. Great for learning modern React patterns and build tools.',
            tech_stack: ['JavaScript', 'React', 'Node.js'],
            difficulty: 'beginner',
            estimated_hours: 3,
            deliverables: [
                'Browse good first issues',
                'Follow contribution guidelines',
                'Submit PR with required tests'
            ],
            pr_requirements: [
                'Reference issue in PR description',
                'Follow code style guidelines',
                'Read and follow CONTRIBUTING.md',
                'Include tests if applicable'
            ],
            repo_url: 'https://github.com/vercel/next.js',
            issue_url: 'https://github.com/vercel/next.js/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22',
            clarity_score: 0.85,
            is_active: true
        },
        {
            title: 'Improve freeCodeCamp Curriculum',
            description: 'Help millions of learners by improving freeCodeCamp\'s curriculum. Fix typos, improve explanations, or add new challenges.',
            tech_stack: ['JavaScript', 'Markdown', 'HTML'],
            difficulty: 'beginner',
            estimated_hours: 2,
            deliverables: [
                'Improve documentation or curriculum',
                'Ensure changes are clear and accurate'
            ],
            pr_requirements: [
                'Reference issue in PR description',
                'Follow style guidelines'
            ],
            repo_url: 'https://github.com/freeCodeCamp/freeCodeCamp',
            issue_url: 'https://github.com/freeCodeCamp/freeCodeCamp/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22',
            clarity_score: 0.90,
            is_active: true
        },
        {
            title: 'Contribute to VS Code',
            description: 'Contribute to the world\'s most popular code editor. Fix bugs, improve documentation, or add small features.',
            tech_stack: ['TypeScript', 'Node.js'],
            difficulty: 'intermediate',
            estimated_hours: 4,
            deliverables: [
                'Address the issue as described',
                'Add tests for new functionality',
                'Update relevant documentation'
            ],
            pr_requirements: [
                'Sign CLA',
                'Reference issue in PR description',
                'Follow code style guidelines',
                'Include tests'
            ],
            repo_url: 'https://github.com/microsoft/vscode',
            issue_url: 'https://github.com/microsoft/vscode/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22',
            clarity_score: 0.80,
            is_active: true
        },
        {
            title: 'Improve React Documentation',
            description: 'Help improve React\'s official documentation. Fix examples, clarify explanations, or add missing content.',
            tech_stack: ['React', 'JavaScript', 'Markdown'],
            difficulty: 'beginner',
            estimated_hours: 2,
            deliverables: [
                'Improve documentation clarity',
                'Ensure code examples work correctly'
            ],
            pr_requirements: [
                'Reference issue in PR description',
                'Follow documentation guidelines'
            ],
            repo_url: 'https://github.com/reactjs/react.dev',
            issue_url: 'https://github.com/reactjs/react.dev/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22',
            clarity_score: 0.85,
            is_active: true
        },
        {
            title: 'Contribute to TensorFlow',
            description: 'Help improve TensorFlow by fixing bugs, adding tests, or improving documentation for this popular ML framework.',
            tech_stack: ['Python', 'C++', 'Machine Learning'],
            difficulty: 'intermediate',
            estimated_hours: 4,
            deliverables: [
                'Fix reported bug or add feature',
                'Add comprehensive tests',
                'Update documentation'
            ],
            pr_requirements: [
                'Sign CLA',
                'Reference issue in PR description',
                'Follow style guidelines',
                'Include tests'
            ],
            repo_url: 'https://github.com/tensorflow/tensorflow',
            issue_url: 'https://github.com/tensorflow/tensorflow/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22',
            clarity_score: 0.75,
            is_active: true
        },
        {
            title: 'Improve Kubernetes Documentation',
            description: 'Help improve Kubernetes documentation. Fix typos, clarify complex concepts, or add missing examples.',
            tech_stack: ['Go', 'Kubernetes', 'Markdown'],
            difficulty: 'intermediate',
            estimated_hours: 3,
            deliverables: [
                'Improve documentation accuracy',
                'Add helpful examples where needed'
            ],
            pr_requirements: [
                'Sign CLA (DCO)',
                'Reference issue in PR description',
                'Follow documentation guidelines'
            ],
            repo_url: 'https://github.com/kubernetes/kubernetes',
            issue_url: 'https://github.com/kubernetes/kubernetes/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22',
            clarity_score: 0.70,
            is_active: true
        },
        {
            title: 'Contribute to Material-UI',
            description: 'Help improve Material-UI React components. Fix styling bugs, improve accessibility, or add missing features.',
            tech_stack: ['React', 'TypeScript', 'CSS'],
            difficulty: 'intermediate',
            estimated_hours: 3,
            deliverables: [
                'Fix bug or implement feature',
                'Add visual regression tests',
                'Update component documentation'
            ],
            pr_requirements: [
                'Reference issue in PR description',
                'Follow code style guidelines',
                'Include tests and docs'
            ],
            repo_url: 'https://github.com/mui/material-ui',
            issue_url: 'https://github.com/mui/material-ui/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22',
            clarity_score: 0.80,
            is_active: true
        },
        {
            title: 'Help Build Rust Language Tools',
            description: 'Contribute to Rust language tools and libraries. Great for learning systems programming and compiler design.',
            tech_stack: ['Rust'],
            difficulty: 'advanced',
            estimated_hours: 4,
            deliverables: [
                'Implement requested feature or fix',
                'Add comprehensive tests',
                'Update relevant documentation'
            ],
            pr_requirements: [
                'Reference issue in PR description',
                'Follow Rust style guidelines',
                'Include tests'
            ],
            repo_url: 'https://github.com/rust-lang/rust',
            issue_url: 'https://github.com/rust-lang/rust/labels/E-easy',
            clarity_score: 0.70,
            is_active: true
        }
    ]
}
