/**
 * GitHub Crawler Service
 * Crawls active open-source repositories for good first issues
 * Filters by: recent commits, CONTRIBUTING.md, issue labels
 */

import { Octokit } from '@octokit/rest'

const GITHUB_TOKEN = process.env.GITHUB_PERSONAL_ACCESS_TOKEN
const octokit = new Octokit({ auth: GITHUB_TOKEN })

/**
 * Crawl repositories matching criteria
 * @param {string[]} techStack - Technologies to filter by
 * @param {string} difficulty - beginner/intermediate/advanced
 * @returns {Promise<Array>} - Array of repository objects
 */
export async function crawlActiveRepos(techStack = [], difficulty = 'beginner') {
    try {
        const languageMap = {
            'React': 'javascript',
            'Vue': 'javascript',
            'Angular': 'typescript',
            'Node.js': 'javascript',
            'Python': 'python',
            'Java': 'java',
            'Go': 'go',
            'Rust': 'rust',
            'TypeScript': 'typescript'
        }

        const primaryLanguage = techStack.length > 0
            ? languageMap[techStack[0]] || 'javascript'
            : 'javascript'

        // Search for repos with good first issues
        const searchQuery = [
            `language:${primaryLanguage}`,
            'good-first-issues:>3',
            'stars:>100',
            'pushed:>2024-12-01', // Last 30 days
            'is:public'
        ].join(' ')

        const { data } = await octokit.rest.search.repos({
            q: searchQuery,
            sort: 'updated',
            order: 'desc',
            per_page: 20
        })

        const repos = []

        for (const repo of data.items.slice(0, 10)) {
            try {
                // Check for CONTRIBUTING.md
                let hasContributing = false
                try {
                    await octokit.rest.repos.getContent({
                        owner: repo.owner.login,
                        repo: repo.name,
                        path: 'CONTRIBUTING.md'
                    })
                    hasContributing = true
                } catch (e) {
                    // File doesn't exist
                }

                // Get recent commits to calculate maintainer activity
                const { data: commits } = await octokit.rest.repos.listCommits({
                    owner: repo.owner.login,
                    repo: repo.name,
                    per_page: 30
                })

                const last30Days = new Date()
                last30Days.setDate(last30Days.getDate() - 30)
                const recentCommits = commits.filter(c =>
                    new Date(c.commit.author.date) > last30Days
                )

                const maintainerActivityScore = Math.min(recentCommits.length / 30, 1)

                // Get average PR merge time
                const { data: pulls } = await octokit.rest.pulls.list({
                    owner: repo.owner.login,
                    repo: repo.name,
                    state: 'closed',
                    per_page: 20
                })

                const mergedPRs = pulls.filter(pr => pr.merged_at)
                let avgMergeDays = 0

                if (mergedPRs.length > 0) {
                    const mergeTimes = mergedPRs.map(pr => {
                        const created = new Date(pr.created_at)
                        const merged = new Date(pr.merged_at)
                        return (merged - created) / (1000 * 60 * 60 * 24) // days
                    })
                    avgMergeDays = Math.round(
                        mergeTimes.reduce((a, b) => a + b, 0) / mergeTimes.length
                    )
                }

                repos.push({
                    full_name: repo.full_name,
                    url: repo.html_url,
                    description: repo.description,
                    tech_stack: [repo.language, ...techStack.slice(0, 3)],
                    stars: repo.stargazers_count,
                    forks: repo.forks_count,
                    last_commit_date: repo.pushed_at,
                    has_contributing: hasContributing,
                    maintainer_activity_score: maintainerActivityScore,
                    avg_pr_merge_days: avgMergeDays,
                    language: repo.language,
                    is_active: true
                })

                // Rate limiting - wait between requests
                await new Promise(resolve => setTimeout(resolve, 200))
            } catch (error) {
                console.error(`Error processing ${repo.full_name}:`, error.message)
                continue
            }
        }

        return repos
    } catch (error) {
        console.error('Error crawling repos:', error)
        throw error
    }
}

/**
 * Fetch good first issues from a repository
 * @param {string} owner - Repo owner
 * @param {string} repo - Repo name
 * @returns {Promise<Array>} - Array of issue objects
 */
export async function fetchGoodFirstIssues(owner, repo) {
    try {
        const { data: issues } = await octokit.rest.issues.listForRepo({
            owner,
            repo,
            labels: 'good first issue,help wanted',
            state: 'open',
            per_page: 10,
            sort: 'created',
            direction: 'desc'
        })

        return issues
            .filter(issue => !issue.pull_request) // Exclude PRs
            .map(issue => ({
                number: issue.number,
                url: issue.html_url,
                title: issue.title,
                body: issue.body || '',
                labels: issue.labels.map(l => l.name),
                created_at: issue.created_at,
                updated_at: issue.updated_at,
                comments_count: issue.comments,
                state: issue.state
            }))
    } catch (error) {
        console.error(`Error fetching issues for ${owner}/${repo}:`, error.message)
        return []
    }
}

/**
 * Calculate issue clarity score based on description quality
 * @param {string} body - Issue body text
 * @returns {number} - Score between 0 and 1
 */
export function calculateClarityScore(body) {
    if (!body || body.length < 50) return 0.2

    let score = 0.5

    // Has code blocks
    if (body.includes('```')) score += 0.15

    // Has steps to reproduce or checkboxes
    if (body.includes('- [ ]') || body.includes('1.') || body.includes('Steps')) {
        score += 0.15
    }

    // Has links or references
    if (body.includes('http') || body.includes('![')) score += 0.1

    // Good length (not too short, not too long)
    if (body.length > 200 && body.length < 2000) score += 0.1

    return Math.min(score, 1.0)
}

/**
 * Estimate hours needed for an issue
 * @param {Object} issue - Issue object
 * @returns {number} - Estimated hours (2-4)
 */
export function estimateIssueHours(issue) {
    const { title, body, labels } = issue

    // Default to 3 hours
    let hours = 3

    // Bug fixes tend to be quicker
    if (labels.some(l => l.toLowerCase().includes('bug'))) {
        hours = 2
    }

    // Documentation can be quick
    if (labels.some(l => l.toLowerCase().includes('documentation'))) {
        hours = 2
    }

    // Features take longer
    if (labels.some(l => l.toLowerCase().includes('feature') || l.toLowerCase().includes('enhancement'))) {
        hours = 4
    }

    // Complex body = more time
    if (body && body.length > 1000) {
        hours = Math.min(hours + 1, 4)
    }

    return Math.max(2, Math.min(hours, 4))
}

/**
 * Sample data generator for testing (when GitHub token not available)
 */
export function generateSampleRepos() {
    return [
        {
            full_name: 'vercel/next.js',
            url: 'https://github.com/vercel/next.js',
            description: 'The React Framework for Production',
            tech_stack: ['JavaScript', 'React', 'Node.js'],
            stars: 120000,
            forks: 25000,
            last_commit_date: new Date().toISOString(),
            has_contributing: true,
            maintainer_activity_score: 0.9,
            avg_pr_merge_days: 3,
            language: 'JavaScript',
            is_active: true
        },
        {
            full_name: 'expressjs/express',
            url: 'https://github.com/expressjs/express',
            description: 'Fast, unopinionated, minimalist web framework for Node.js',
            tech_stack: ['JavaScript', 'Node.js'],
            stars: 63000,
            forks: 15000,
            last_commit_date: new Date().toISOString(),
            has_contributing: true,
            maintainer_activity_score: 0.75,
            avg_pr_merge_days: 7,
            language: 'JavaScript',
            is_active: true
        },
        {
            full_name: 'django/django',
            url: 'https://github.com/django/django',
            description: 'The Web framework for perfectionists with deadlines',
            tech_stack: ['Python'],
            stars: 75000,
            forks: 30000,
            last_commit_date: new Date().toISOString(),
            has_contributing: true,
            maintainer_activity_score: 0.85,
            avg_pr_merge_days: 5,
            language: 'Python',
            is_active: true
        }
    ]
}

/**
 * Sample issues generator
 */
export function generateSampleIssues(repoName) {
    return [
        {
            number: 1,
            url: `https://github.com/${repoName}/issues`,
            title: 'Browse open issues in this repository',
            body: 'Visit the repository to find good first issues that match your skill level.',
            labels: ['good first issue', 'help wanted'],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            comments_count: 0,
            state: 'open'
        }
    ]
}
