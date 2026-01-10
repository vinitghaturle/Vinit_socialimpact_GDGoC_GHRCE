import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { H1, H2, H3, Body, BodyLarge } from '../components/design/Typography'
import Button from '../components/design/Button'
import Card, { CardHeader, CardTitle, CardContent } from '../components/design/Card'

const API_URL = import.meta.env.VITE_API_BASE_URL 
console.log("API BASE:", import.meta.env.VITE_API_BASE_URL);

export default function Recommendations() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [recommendations, setRecommendations] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }

    fetchRecommendations()
  }, [user])

  const fetchRecommendations = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_BASE}/api/recommendations/${id}`, {
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json"
  }
});
      
      if (!response.ok) {
        throw new Error('Failed to fetch recommendations')
      }

      const data = await response.json()
      setRecommendations(data.data)
      setError(null)
    } catch (err) {
      console.error('Error fetching recommendations:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-light">
        <Card className="p-8 max-w-md">
          <H2 className="mb-4 text-center">Auth Required</H2>
          <Body className="text-center text-neutral-600 mb-6">
            Please complete onboarding to see your personalized recommendations.
          </Body>
          <Button variant="primary" onClick={() => navigate('/onboarding')} className="w-full">
            Go to Onboarding
          </Button>
        </Card>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary mx-auto mb-4" />
          <Body>Analyzing your profile and generating recommendations...</Body>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-light">
        <Card className="p-8 max-w-md">
          <H2 className="mb-4 text-center text-red-600">Error</H2>
          <Body className="text-center text-neutral-600 mb-6">
            {error || 'Failed to load recommendations. Please try again.'}
          </Body>
          <Button variant="primary" onClick={fetchRecommendations} className="w-full">
            Retry
          </Button>
          <Button variant="ghost" onClick={() => navigate('/career-onboarding')} className="w-full mt-2">
            Update Profile
          </Button>
        </Card>
      </div>
    )
  }

  if (!recommendations) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-light">
        <Card className="p-8 max-w-md">
          <H2 className="mb-4 text-center">No Recommendations Yet</H2>
          <Body className="text-center text-neutral-600 mb-6">
            Complete your career profile to get personalized recommendations.
          </Body>
          <Button variant="primary" onClick={() => navigate('/career-onboarding')} className="w-full">
            Complete Career Profile
          </Button>
        </Card>
      </div>
    )
  }

  const {
    recommended_repos = [],
    recommended_gigs = [],
    skill_coverage = [],
    difficulty_tier,
    overall_readiness
  } = recommendations

  return (
    <div className="min-h-screen bg-brand-light">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-10">
        <div className="container-centered py-4">
          <div className="flex items-center justify-between">
            <H3>GitHub Hiring Signal</H3>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={() => navigate('/career-onboarding')}>
                Update Career Profile
              </Button>
              <Button variant="ghost" onClick={() => navigate('/dashboard')}>
                Dashboard
              </Button>
              <Button variant="ghost" onClick={() => navigate('/profile')}>
                Profile
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container-centered py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header Section */}
          <div className="text-center mb-8">
            <H1 className="mb-4">Your Personalized Recommendations</H1>
            <BodyLarge className="text-neutral-600 mb-4">
              Based on your profile, these are the fastest real projects to build credible experience.
            </BodyLarge>
            <div className="flex items-center justify-center gap-4">
              <span className="px-4 py-2 bg-brand-primary text-white rounded-lg font-medium capitalize">
                {difficulty_tier} Level
              </span>
              <span className="px-4 py-2 bg-green-100 text-green-800 rounded-lg font-medium">
                {Math.round(overall_readiness * 100)}% Ready
              </span>
            </div>
          </div>

          {/* Top 3 Recommended Projects */}
          <div className="mb-12">
            <H2 className="mb-6">Top {recommended_repos.length} Recommended Open-Source Projects</H2>
            <div className="grid md:grid-cols-3 gap-6">
              {recommended_repos.map((repo, index) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="text-base">{repo.full_name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <Body className="text-neutral-600 text-sm line-clamp-2">
                        {repo.description || 'Active repository with good first issues'}
                      </Body>
                      <div className="flex flex-wrap gap-2">
                        {repo.tech_stack?.slice(0, 3).map((tech, i) => (
                          <span key={i} className="px-2 py-1 bg-brand-light text-brand-primary rounded text-xs">
                            {tech}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-neutral-600">
                        <span>⭐ {repo.stars?.toLocaleString() || 0}</span>
                        <span>🍴 {repo.forks?.toLocaleString() || 0}</span>
                        {repo.match_score && (
                          <span className="ml-auto font-medium text-brand-primary">
                            {Math.round(repo.match_score)}% match
                          </span>
                        )}
                      </div>
                      <a 
                        href={repo.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="block"
                      >
                        <Button variant="primary" className="w-full mt-4">
                          View on GitHub →
                        </Button>
                      </a>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Micro-Gigs */}
          <div className="mb-12">
            <H2 className="mb-6">Recommended Micro-Gigs ({recommended_gigs.length} tasks)</H2>
            <div className="space-y-4">
              {recommended_gigs.map((gig, index) => (
                <Card key={index}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <H3 className="mb-2">{gig.title}</H3>
                        <Body className="text-neutral-600 mb-3">
                          {gig.description}
                        </Body>
                        <div className="flex flex-wrap gap-2 mb-3">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            gig.difficulty === 'beginner' ? 'bg-green-100 text-green-800' :
                            gig.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {gig.difficulty.charAt(0).toUpperCase() + gig.difficulty.slice(1)}
                          </span>
                          {gig.tech_stack?.map((tech, i) => (
                            <span key={i} className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                              {tech}
                            </span>
                          ))}
                          {gig.match_score && (
                            <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs font-medium">
                              {Math.round(gig.match_score)}% match
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-6 text-sm text-neutral-600">
                          <span>⏱️ {gig.estimated_hours} hours</span>
                          <span>📍 Good first issue</span>
                        </div>
                      </div>
                      <a 
                        href={gig.issue_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                      >
                        <Button variant="primary">View Issue →</Button>
                      </a>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Skill Coverage Map */}
          {skill_coverage.length > 0 && (
            <div>
              <H2 className="mb-6">Skill Coverage from Recommendations</H2>
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {skill_coverage.map((item, index) => (
                      <div key={index}>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <Body className="font-medium">{item.skill}</Body>
                            <span className="text-xs text-neutral-500">
                              {item.gig_count} {item.gig_count === 1 ? 'gig' : 'gigs'} · {item.hours}hrs
                            </span>
                          </div>
                          <Body className="text-sm text-neutral-600">
                            {Math.round(item.coverage_percent)}%
                          </Body>
                        </div>
                        <div className="w-full bg-neutral-200 rounded-full h-2">
                          <div
                            className="bg-brand-primary h-2 rounded-full transition-all"
                            style={{ width: `${item.coverage_percent}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <div className="mt-12 text-center">
            <Body className="text-neutral-600 mb-4">
              Ready to start building?
            </Body>
            <div className="flex gap-4 justify-center">
              <Button variant="primary" size="lg"onClick={() => navigate('/dashboard')}>
                Go to Dashboard
              </Button>
              <Button variant="ghost" size="lg" onClick={fetchRecommendations}>
                Refresh Recommendations
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
