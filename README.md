# WhatsApp Server Setup

This is a standalone Node.js server that handles WhatsApp Web.js connections for your Next.js CRM application.

## Prerequisites

- Node.js 18+ installed
- Chrome/Chromium (usually comes with the OS)

## Setup Instructions

1. **Navigate to the whatsapp-server directory:**
   \`\`\`bash
   cd whatsapp-server
   \`\`\`

2. **Install dependencies:**
   \`\`\`bash
   npm install
   \`\`\`

3. **Start the server:**
   \`\`\`bash
   npm run dev
   \`\`\`

   The server will start on port 3001 by default.

4. **Configure environment variable (optional):**
   Create a `.env` file:
   \`\`\`
   WHATSAPP_SERVER_PORT=3001
   \`\`\`

## How It Works

- The server creates isolated WhatsApp Web.js clients for each user
- Each user gets their own session with LocalAuth strategy
- QR codes are generated and stored temporarily
- Messages are sent through the connected WhatsApp clients

## API Endpoints

- `POST /api/init` - Initialize WhatsApp client for a user
- `GET /api/qr/:userId` - Get QR code for scanning
- `GET /api/status/:userId` - Check connection status
- `POST /api/send` - Send WhatsApp message
- `POST /api/disconnect` - Disconnect WhatsApp client
- `GET /health` - Health check

## Production Deployment

For production, you'll want to:
1. Deploy this server separately (e.g., on a VPS or cloud server)
2. Use PM2 or similar for process management
3. Set up proper authentication/authorization
4. Configure HTTPS
5. Set up environment variables properly

## Troubleshooting

- If Puppeteer fails to launch Chrome, install Chromium:
  \`\`\`bash
  # Ubuntu/Debian
  sudo apt-get install chromium-browser
  
  # macOS
  brew install chromium
  \`\`\`

- Make sure port 3001 is not in use
- Check logs for any authentication errors
