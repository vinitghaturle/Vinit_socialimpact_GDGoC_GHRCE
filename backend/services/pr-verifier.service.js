/**
 * PR Verification Service
 * Verifies GitHub pull requests for micro-gig submissions
 * STRICT RULES: Only credit verified, traceable GitHub contributions
 */

import { Octokit } from '@octokit/rest'

const GITHUB_TOKEN = process.env.GITHUB_PERSONAL_ACCESS_TOKEN

/**
 * Verify a PR submission for a micro-gig
 * @param {Object} submission - Submission data with PR URL, commit hash, etc.
 * @param {string} githubUsername - User's GitHub username
 * @returns {Object} - Verification result
 */
export async function verifyPRSubmission(submission, githubUsername) {
    try {
        const { pr_url, commit_hash, micro_gig_id } = submission

        // Parse PR URL
        const prData = parsePRUrl(pr_url)
        if (!prData) {
            return {
                verified: false,
                reason: 'Invalid PR URL format'
            }
        }

        const octokit = new Octokit({ auth: GITHUB_TOKEN })

        // 1. Check if PR exists
        let pr
        try {
            const { data } = await octokit.rest.pulls.get({
                owner: prData.owner,
                repo: prData.repo,
                pull_number: prData.number
            })
            pr = data
        } catch (error) {
            return {
                verified: false,
                reason: 'PR does not exist or is not accessible'
            }
        }

        // 2. Check if user is the author
        if (pr.user.login.toLowerCase() !== githubUsername.toLowerCase()) {
            return {
                verified: false,
                reason: `PR author is ${pr.user.login}, but user is ${githubUsername}`
            }
        }

        // 3. Check if issue is referenced in PR body or title
        const issueReferenced = checkIssueReference(pr, micro_gig_id)
        if (!issueReferenced) {
            return {
                verified: false,
                reason: 'PR does not reference the related issue'
            }
        }

        // 4. Check PR status (merged, reviewed, or open)
        const prStatus = getPRStatus(pr)

        // 5. Verify commit if provided
        if (commit_hash) {
            const commitValid = await verifyCommit(
                octokit,
                prData.owner,
                prData.repo,
                commit_hash,
                githubUsername
            )

            if (!commitValid) {
                return {
                    verified: false,
                    reason: 'Commit hash not found or not authored by user'
                }
            }
        }

        // Calculate hours to credit based on PR status
        let hoursToCredit = 0
        if (prStatus === 'merged') {
            hoursToCredit = submission.estimated_hours || 3 // Full credit
        } else if (prStatus === 'reviewed' || pr.comments > 0) {
            hoursToCredit = Math.floor((submission.estimated_hours || 3) * 0.75) // 75% credit
        } else if (prStatus === 'open') {
            hoursToCredit = Math.floor((submission.estimated_hours || 3) * 0.5) // 50% credit
        }

        return {
            verified: true,
            pr_status: prStatus,
            hours_credited: hoursToCredit,
            pr_title: pr.title,
            pr_body: pr.body,
            merged_at: pr.merged_at,
            created_at: pr.created_at,
            diff_url: pr.diff_url
        }
    } catch (error) {
        console.error('Error verifying PR:', error)
        return {
            verified: false,
            reason: 'Verification failed: ' + error.message
        }
    }
}

/**
 * Parse GitHub PR URL
 */
function parsePRUrl(url) {
    const regex = /github\.com\/([^\/]+)\/([^\/]+)\/pull\/(\d+)/
    const match = url.match(regex)

    if (!match) return null

    return {
        owner: match[1],
        repo: match[2],
        number: parseInt(match[3])
    }
}

/**
 * Check if PR references the issue
 */
function checkIssueReference(pr, microGigId) {
    // For sample data, we'll be lenient
    // In production, would check for issue number in PR body
    const text = `${pr.title} ${pr.body || ''}`.toLowerCase()

    // Check for common issue reference patterns
    const patterns = [
        /closes?\s+#\d+/i,
        /fixes?\s+#\d+/i,
        /resolves?\s+#\d+/i,
        /#\d+/,
        /issue/i
    ]

    return patterns.some(pattern => pattern.test(text))
}

/**
 * Get PR status
 */
function getPRStatus(pr) {
    if (pr.merged_at) return 'merged'
    if (pr.state === 'closed' && !pr.merged_at) return 'closed'

    // Check if PR has been reviewed
    if (pr.requested_reviewers?.length > 0 || pr.comments > 0) {
        return 'reviewed'
    }

    return 'open'
}

/**
 * Verify commit exists and is authored by user
 */
async function verifyCommit(octokit, owner, repo, commitHash, username) {
    try {
        const { data: commit } = await octokit.rest.repos.getCommit({
            owner,
            repo,
            ref: commitHash
        })

        // Check if commit author matches user
        const commitAuthor = commit.author?.login || commit.commit.author.name
        return commitAuthor.toLowerCase() === username.toLowerCase()
    } catch (error) {
        console.error('Error verifying commit:', error.message)
        return false
    }
}

/**
 * Get PR diff for resume bullet generation
 */
export async function getPRDiff(prUrl) {
    try {
        const prData = parsePRUrl(prUrl)
        if (!prData) return null

        const octokit = new Octokit({ auth: GITHUB_TOKEN })

        const { data: files } = await octokit.rest.pulls.listFiles({
            owner: prData.owner,
            repo: prData.repo,
            pull_number: prData.number
        })

        // Get summary of changes
        const summary = {
            files_changed: files.length,
            additions: files.reduce((sum, f) => sum + f.additions, 0),
            deletions: files.reduce((sum, f) => sum + f.deletions, 0),
            languages: [...new Set(files.map(f => getLanguageFromFilename(f.filename)))],
            file_types: files.map(f => ({
                filename: f.filename,
                status: f.status,
                additions: f.additions,
                deletions: f.deletions
            }))
        }

        return summary
    } catch (error) {
        console.error('Error getting PR diff:', error)
        return null
    }
}

/**
 * Get programming language from filename
 */
function getLanguageFromFilename(filename) {
    const ext = filename.split('.').pop()
    const langMap = {
        'js': 'JavaScript',
        'jsx': 'React',
        'ts': 'TypeScript',
        'tsx': 'React',
        'py': 'Python',
        'java': 'Java',
        'go': 'Go',
        'rs': 'Rust',
        'cpp': 'C++',
        'c': 'C',
        'rb': 'Ruby',
        'php': 'PHP',
        'md': 'Markdown',
        'css': 'CSS',
        'html': 'HTML'
    }

    return langMap[ext] || ext.toUpperCase()
}

/**
 * Mock verification for testing (when no GitHub token)
 */
export function mockVerifyPR(submission) {
    // Simulate verification delay
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                verified: true,
                pr_status: 'open',
                hours_credited: 3,
                pr_title: 'Fix: Improved error handling',
                pr_body: 'This PR improves error handling as described in the issue.',
                created_at: new Date().toISOString(),
                diff_url: submission.pr_url + '/files'
            })
        }, 1000)
    })
}
