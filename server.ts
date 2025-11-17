import express from 'express'
import { Client, LocalAuth } from 'whatsapp-web.js'
import qrcode from 'qrcode'
import cors from 'cors'

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors())
app.use(express.json())

// Store WhatsApp clients by user ID
const clients = new Map<string, Client>()
const qrCodes = new Map<string, string>()
const connectionStatus = new Map<string, { isConnected: boolean; phoneNumber?: string }>()

// Initialize WhatsApp client for a user
app.post('/api/init', async (req, res) => {
  try {
    const { userId } = req.body

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' })
    }

    // Check if client already exists
    if (clients.has(userId)) {
      const status = connectionStatus.get(userId)
      return res.json({
        success: true,
        isConnected: status?.isConnected || false,
        phoneNumber: status?.phoneNumber,
      })
    }

    // Create new WhatsApp client
    const client = new Client({
      authStrategy: new LocalAuth({
        clientId: userId,
      }),
      puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      },
    })

    // Handle QR code generation
    client.on('qr', async (qr) => {
      console.log(`[WhatsApp] QR Code generated for user: ${userId}`)
      try {
        const qrCodeData = await qrcode.toDataURL(qr)
        qrCodes.set(userId, qrCodeData)
      } catch (err) {
        console.error('[WhatsApp] QR code generation error:', err)
      }
    })

    // Handle successful authentication
    client.on('ready', () => {
      console.log(`[WhatsApp] Client ready for user: ${userId}`)
      const phoneNumber = client.info?.wid?.user || 'Unknown'
      connectionStatus.set(userId, {
        isConnected: true,
        phoneNumber: `+${phoneNumber}`,
      })
      qrCodes.delete(userId)
    })

    // Handle authentication failure
    client.on('auth_failure', (msg) => {
      console.error(`[WhatsApp] Auth failure for user ${userId}:`, msg)
      connectionStatus.set(userId, { isConnected: false })
    })

    // Handle disconnection
    client.on('disconnected', (reason) => {
      console.log(`[WhatsApp] Client disconnected for user ${userId}:`, reason)
      connectionStatus.set(userId, { isConnected: false })
      clients.delete(userId)
      qrCodes.delete(userId)
    })

    // Initialize the client
    await client.initialize()
    clients.set(userId, client)

    res.json({ success: true, message: 'WhatsApp client initialized' })
  } catch (error) {
    console.error('[WhatsApp] Init error:', error)
    res.status(500).json({ error: 'Failed to initialize WhatsApp client' })
  }
})

// Get QR code
app.get('/api/qr/:userId', (req, res) => {
  const { userId } = req.params
  const qrCode = qrCodes.get(userId)

  if (!qrCode) {
    return res.status(404).json({ error: 'QR code not available' })
  }

  res.json({ qrCode })
})

// Get connection status
app.get('/api/status/:userId', (req, res) => {
  const { userId } = req.params
  const status = connectionStatus.get(userId)

  res.json({
    isConnected: status?.isConnected || false,
    phoneNumber: status?.phoneNumber || null,
  })
})

// Send message
app.post('/api/send', async (req, res) => {
  try {
    const { userId, phone, message } = req.body

    if (!userId || !phone || !message) {
      return res.status(400).json({ error: 'User ID, phone, and message are required' })
    }

    const client = clients.get(userId)

    if (!client) {
      return res.status(400).json({ error: 'WhatsApp client not initialized' })
    }

    const status = connectionStatus.get(userId)
    if (!status?.isConnected) {
      return res.status(400).json({ error: 'WhatsApp is not connected' })
    }

    // Format phone number (remove + and spaces)
    const formattedPhone = phone.replace(/[^0-9]/g, '')
    const chatId = `${formattedPhone}@c.us`

    // Send message
    await client.sendMessage(chatId, message)

    res.json({
      success: true,
      message: 'Message sent successfully',
    })
  } catch (error) {
    console.error('[WhatsApp] Send message error:', error)
    res.status(500).json({ error: 'Failed to send message' })
  }
})

// Disconnect WhatsApp
app.post('/api/disconnect', async (req, res) => {
  try {
    const { userId } = req.body

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' })
    }

    const client = clients.get(userId)

    if (!client) {
      return res.json({ success: true, message: 'Client not found' })
    }

    await client.destroy()
    clients.delete(userId)
    qrCodes.delete(userId)
    connectionStatus.delete(userId)

    res.json({ success: true, message: 'WhatsApp disconnected successfully' })
  } catch (error) {
    console.error('[WhatsApp] Disconnect error:', error)
    res.status(500).json({ error: 'Failed to disconnect WhatsApp' })
  }
})

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', clients: clients.size })
})

app.listen(PORT, () => {
  console.log(`[WhatsApp Server] Running on port ${PORT}`)
})
