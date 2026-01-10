import { Octokit } from '@octokit/rest'

/**
 * GitHub API Service
 * Uses Octokit to interact with GitHub API
 */

/**
 * Fetch all repositories for a user
 */
export async function fetchUserRepositories(accessToken) {
    const octokit = new Octokit({ auth: accessToken })

    try {
        // Get authenticated user's repos (including private)
        const { data: repos } = await octokit.rest.repos.listForAuthenticatedUser({
            sort: 'updated',
            per_page: 100,
            affiliation: 'owner,collaborator,organization_member'
        })

        // Transform to our format
        return repos.map(repo => ({
            name: repo.full_name,
            url: repo.html_url,
            description: repo.description,
            language: repo.language,
            stars: repo.stargazers_count,
            forks: repo.forks_count,
            createdAt: repo.created_at,
            updatedAt: repo.updated_at
        }))
    } catch (error) {
        console.error('Error fetching repositories:', error.message)
        throw new Error('Failed to fetch GitHub repositories')
    }
}

/**
 * Fetch commit history for a repository
 */
export async function fetchCommitHistory(accessToken, owner, repo) {
    const octokit = new Octokit({ auth: accessToken })

    try {
        const { data: commits } = await octokit.rest.repos.listCommits({
            owner,
            repo,
            per_page: 100
        })

        return commits.map(commit => ({
            sha: commit.sha,
            message: commit.commit.message,
            date: commit.commit.author.date,
            author: commit.commit.author.name,
            url: commit.html_url
        }))
    } catch (error) {
        console.error(`Error fetching commits for ${owner}/${repo}:`, error.message)
        return []
    }
}

/**
 * Fetch issues created or assigned to user
 */
export async function fetchUserIssues(accessToken) {
    const octokit = new Octokit({ auth: accessToken })

    try {
        const { data: issues } = await octokit.rest.issues.listForAuthenticatedUser({
            filter: 'all',
            state: 'closed', // Only closed/completed issues
            sort: 'updated',
            per_page: 100
        })

        // Filter out PRs (GitHub API returns PRs as issues)
        const actualIssues = issues.filter(issue => !issue.pull_request)

        return actualIssues.map(issue => ({
            id: issue.id,
            number: issue.number,
            title: issue.title,
            body: issue.body,
            state: issue.state,
            url: issue.html_url,
            repository: issue.repository_url.split('/').slice(-2).join('/'),
            createdAt: issue.created_at,
            closedAt: issue.closed_at,
            labels: issue.labels.map(l => l.name)
        }))
    } catch (error) {
        console.error('Error fetching issues:', error.message)
        return []
    }
}

/**
 * Fetch pull requests created by user
 */
export async function fetchUserPullRequests(accessToken) {
    const octokit = new Octokit({ auth: accessToken })

    try {
        const { data: searchResults } = await octokit.rest.search.issuesAndPullRequests({
            q: 'is:pr author:@me is:merged',
            sort: 'updated',
            per_page: 100
        })

        return searchResults.items.map(pr => ({
            id: pr.id,
            number: pr.number,
            title: pr.title,
            body: pr.body,
            state: pr.state,
            url: pr.html_url,
            repository: pr.repository_url.split('/').slice(-2).join('/'),
            createdAt: pr.created_at,
            mergedAt: pr.closed_at, // Assuming merged since we filtered for is:merged
            labels: pr.labels.map(l => l.name)
        }))
    } catch (error) {
        console.error('Error fetching pull requests:', error.message)
        return []
    }
}

/**
 * Analyze code contributions to extract programming languages
 */
export async function analyzeCodeContributions(accessToken, repositories) {
    const octokit = new Octokit({ auth: accessToken })
    const languageCounts = {}

    for (const repo of repositories.slice(0, 20)) { // Limit to avoid rate limits
        try {
            const [owner, repoName] = repo.name.split('/')
            const { data: languages } = await octokit.rest.repos.listLanguages({
                owner,
                repo: repoName
            })

            // Aggregate language usage
            for (const [lang, bytes] of Object.entries(languages)) {
                languageCounts[lang] = (languageCounts[lang] || 0) + bytes
            }
        } catch (error) {
            // Skip repos we can't access
            continue
        }
    }

    // Convert to array and sort by usage
    return Object.entries(languageCounts)
        .map(([language, bytes]) => ({ language, bytes }))
        .sort((a, b) => b.bytes - a.bytes)
}

/**
 * Get authenticated user info
 */
export async function getAuthenticatedUser(accessToken) {
    const octokit = new Octokit({ auth: accessToken })

    try {
        const { data: user } = await octokit.rest.users.getAuthenticated()
        return {
            username: user.login,
            name: user.name,
            email: user.email,
            bio: user.bio,
            avatarUrl: user.avatar_url,
            profileUrl: user.html_url,
            publicRepos: user.public_repos,
            followers: user.followers,
            following: user.following
        }
    } catch (error) {
        console.error('Error fetching user info:', error.message)
        throw new Error('Failed to fetch GitHub user info')
    }
}
