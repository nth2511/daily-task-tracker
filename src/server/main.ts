import { createApp } from './app.js'
import { env } from '../config/env.js'

const app = createApp()

const server = app.listen(env.port, () => {
  console.log(`Server running on port ${env.port}`)
})

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server')
  server.close(() => {
    console.log('HTTP server closed')
    process.exit(0)
  })
})
