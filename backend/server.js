import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import githubRoutes from './routes/github.js'
import profileRoutes from './routes/profile.js'
import recommendationsRoutes from './routes/recommendations.js'
import submissionsRoutes from './routes/submissions.js'

const app = express()
const PORT = process.env.PORT || 8080

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'https://techsprint101.netlify.app/',
    credentials: true
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'github-hiring-signal-api',
        timestamp: new Date().toISOString()
    })
})

// API Routes
app.get('/api', (req, res) => {
    res.json({
        message: 'GitHub Hiring Signal API',
        version: '1.0.0',
        endpoints: {
            github: '/api/github',
            profile: '/api/profile'
        }
    })
})

// Mount routes
app.use('/api/github', githubRoutes)
app.use('/api/profile', profileRoutes)
app.use('/api/recommendations', recommendationsRoutes)
app.use('/api/submissions', submissionsRoutes)

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' })
})

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err)
    res.status(500).json({
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? err.message : undefined
    })
})

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`)
    console.log(`📊 Health check: http://localhost:${PORT}/health`)
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`)
})

export default app
