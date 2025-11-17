# WhatsApp Server Deployment Guide

This guide covers deploying your WhatsApp Web.js server to various platforms.

## Prerequisites

- Node.js 18 or higher
- A server with persistent storage (WhatsApp sessions need to persist)
- Minimum 1GB RAM recommended

## Deployment Options

### Option 1: Railway (Recommended)

Railway provides persistent storage and is perfect for WhatsApp servers.

1. **Install Railway CLI**
   \`\`\`bash
   npm install -g @railway/cli
   \`\`\`

2. **Login to Railway**
   \`\`\`bash
   railway login
   \`\`\`

3. **Deploy**
   \`\`\`bash
   cd whatsapp-server
   railway init
   railway up
   \`\`\`

4. **Add Persistent Storage**
   - Go to your Railway project dashboard
   - Click on your service
   - Go to "Volumes" tab
   - Add a volume mounted at `/app/.wwebjs_auth`

5. **Get Your Server URL**
   - Railway will provide a public URL
   - Copy this URL for your Next.js app

### Option 2: Render

Render offers persistent disks ideal for WhatsApp sessions.

1. **Connect Your Repository**
   - Go to [render.com](https://render.com)
   - Click "New +" → "Web Service"
   - Connect your Git repository

2. **Configure Service**
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Add Persistent Disk**:
     - Name: `whatsapp-data`
     - Mount Path: `/app/.wwebjs_auth`
     - Size: 1GB

3. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment to complete
   - Copy your service URL

### Option 3: DigitalOcean App Platform

1. **Create New App**
   - Go to DigitalOcean Apps
   - Click "Create App"
   - Choose GitHub repository

2. **Configure**
   - Select the `whatsapp-server` directory
   - Build command: `npm install && npm run build`
   - Run command: `npm start`

3. **Add Storage Volume**
   - Add a volume at `/app/.wwebjs_auth`
   - Size: 1GB minimum

### Option 4: Docker on VPS

Perfect for AWS EC2, Google Cloud, or any VPS.

1. **SSH into your server**
   \`\`\`bash
   ssh user@your-server-ip
   \`\`\`

2. **Clone your repository**
   \`\`\`bash
   git clone your-repo-url
   cd whatsapp-server
   \`\`\`

3. **Build Docker image**
   \`\`\`bash
   docker build -t whatsapp-server .
   \`\`\`

4. **Run container**
   \`\`\`bash
   docker run -d \
     --name whatsapp-server \
     -p 3001:3001 \
     -v $(pwd)/.wwebjs_auth:/app/.wwebjs_auth \
     --restart unless-stopped \
     whatsapp-server
   \`\`\`

5. **Setup reverse proxy (Nginx)**
   \`\`\`nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:3001;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   \`\`\`

## Configure Next.js App

After deploying, add the server URL to your Next.js environment variables:

1. **Add to Vercel**
   - Go to your Vercel project settings
   - Add environment variable:
     \`\`\`
     WHATSAPP_SERVER_URL=https://your-whatsapp-server.railway.app
     \`\`\`

2. **Or add to .env.local** (for local development)
   \`\`\`
   WHATSAPP_SERVER_URL=http://localhost:3001
   \`\`\`

## Testing Your Deployment

1. **Health Check**
   \`\`\`bash
   curl https://your-server-url/health
   \`\`\`
   
   Expected response:
   \`\`\`json
   {"status":"ok","clients":0}
   \`\`\`

2. **Test in Your App**
   - Go to your Next.js app
   - Navigate to WhatsApp page
   - Click "Connect WhatsApp"
   - QR code should appear

## Monitoring

### View Logs

**Railway:**
\`\`\`bash
railway logs
\`\`\`

**Render:**
- Go to your service dashboard
- Click "Logs" tab

**Docker:**
\`\`\`bash
docker logs -f whatsapp-server
\`\`\`

### Common Issues

1. **QR Code not appearing**
   - Check if Chromium installed correctly
   - Verify server logs for Puppeteer errors

2. **Connection drops**
   - Ensure persistent storage is properly mounted
   - Check if `.wwebjs_auth` directory exists

3. **Out of memory**
   - Increase server RAM to at least 1GB
   - Monitor memory usage in logs

## Security Recommendations

1. **Add Authentication**
   - Implement API key validation
   - Use JWT tokens from your Next.js app

2. **Rate Limiting**
   - Install and configure express-rate-limit
   - Prevent abuse of your WhatsApp connection

3. **HTTPS**
   - Always use HTTPS in production
   - Railway/Render provide SSL automatically

4. **Environment Variables**
   - Never commit sensitive data
   - Use platform-provided secrets management

## Scaling

For multiple users:
- Each user gets their own WhatsApp client instance
- Monitor memory usage (each client uses ~100-200MB)
- Consider horizontal scaling for 50+ concurrent users

## Support

If you encounter issues:
- Check server logs first
- Verify persistent storage is mounted
- Test with `curl` commands
- Review WhatsApp Web.js documentation
