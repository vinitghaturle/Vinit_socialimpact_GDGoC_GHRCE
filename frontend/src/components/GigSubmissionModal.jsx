import { useState } from 'react'
import { motion } from 'framer-motion'
import { H3, Body } from './design/Typography'
import Button from './design/Button'
import Card, { CardContent } from './design/Card'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

export default function GigSubmissionModal({ gig, user, onClose, onSuccess }) {
  const [prUrl, setPrUrl] = useState('')
  const [commitHash, setCommitHash] = useState('')
  const [explanation, setExplanation] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (explanation.length < 50) {
      setError('Explanation must be at least 50 characters')
      return
    }

    if (explanation.length > 200) {
      setError('Explanation must be under 200 characters')
      return
    }

    try {
      setSubmitting(true)
      setError(null)

      const response = await fetch(`${API_URL}/api/submissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          micro_gig_id: gig.id,
          pr_url: prUrl,
          commit_hash: commitHash || null,
          explanation
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Submission failed')
      }

      onSuccess(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="max-w-2xl w-full"
      >
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <H3>Submit Completed Gig</H3>
              <button
                onClick={onClose}
                className="text-neutral-500 hover:text-neutral-700 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="bg-brand-light p-4 rounded-lg mb-6">
              <Body className="font-medium mb-1">{gig.title}</Body>
              <Body className="text-sm text-neutral-600">
                {gig.estimated_hours} hours · {gig.difficulty}
              </Body>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* PR URL */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Pull Request URL *
                </label>
                <input
                  type="url"
                  value={prUrl}
                  onChange={(e) => setPrUrl(e.target.value)}
                  placeholder="https://github.com/owner/repo/pull/123"
                  className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                  required
                />
                <Body className="text-xs text-neutral-500 mt-1">
                  Link to your merged or reviewed pull request
                </Body>
              </div>

              {/* Commit Hash (Optional) */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Commit Hash (Optional)
                </label>
                <input
                  type="text"
                  value={commitHash}
                  onChange={(e) => setCommitHash(e.target.value)}
                  placeholder="abc123def456..."
                  className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                />
              </div>

              {/* Explanation */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  What did you accomplish? *
                </label>
                <textarea
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Briefly explain what you did and how it addressed the issue..."
                  rows={4}
                  className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent resize-none"
                  required
                />
                <Body className="text-xs text-neutral-500 mt-1">
                  {explanation.length}/200 characters (minimum 50)
                </Body>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <Body className="text-red-800 text-sm">{error}</Body>
                </div>
              )}

              {/* Requirements Reminder */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <Body className="text-sm font-medium mb-2">Verification Requirements:</Body>
                <ul className="text-sm text-neutral-700 space-y-1">
                  <li>✓ You must be the PR author</li>
                  <li>✓ PR must reference the issue</li>
                  <li>✓ PR should be reviewed or merged</li>
                  <li>✓ No screenshots, uploads, or ZIP files</li>
                </ul>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={onClose}
                  disabled={submitting}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={submitting || !prUrl || explanation.length < 50}
                  className="flex-1"
                >
                  {submitting ? 'Verifying...' : 'Submit for Verification'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
