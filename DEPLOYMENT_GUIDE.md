# 🚀 BINGO Game - Deployment Guide

Complete guide to deploy the Bingo game to production.

## 📋 Quick Deploy Checklist

- [ ] Environment variables configured
- [ ] Build succeeds without errors
- [ ] All pages validated
- [ ] Assets optimized
- [ ] Security headers set
- [ ] Analytics configured (optional)
- [ ] Domain configured
- [ ] SSL certificate ready
- [ ] Database migrations run (if needed)
- [ ] Monitoring set up

## 🌐 Deployment Platforms

### Option 1: Vercel (Recommended - 1 minute setup)

**Easiest deployment option for Next.js**

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from project directory
cd /workspace/web
vercel

# Follow prompts to:
# - Link to Vercel account
# - Select framework (Next.js)
# - Configure environment variables
```

**Environment Variables in Vercel:**
1. Go to Settings → Environment Variables
2. Add:
   - `NEXT_PUBLIC_WS_URL` (optional): WebSocket URL
   - `NEXT_PUBLIC_APP_URL`: Your domain (e.g., https://bingo.example.com)

**Deploy Updates:**
```bash
vercel --prod
```

### Option 2: Netlify

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Build first
npm run build

# Deploy
netlify deploy --prod --dir=.next

# Or connect to GitHub for auto-deploy
# Go to app.netlify.com and connect your repo
```

**Netlify Configuration (netlify.toml):**
```toml
[build]
command = "npm run build"
publish = ".next"

[[redirects]]
from = "/*"
to = "/index.html"
status = 200
```

### Option 3: Railway

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login and deploy
railway login
railway up
```

### Option 4: Render

1. Log in to **[render.com](https://render.com)** and connect your GitHub account.
2. Click **New +** → **Web Service**.
3. Select your repository: `sandelaravikiran/DevopsBingo`.
4. Configure service settings:
   - **Name**: `devops-bingo`
   - **Root Directory**: `web` *(Required)*
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npx next start -p $PORT`
   - **Instance Type**: `Free`
5. Click **Create Web Service**. Render will automatically build and deploy the Next.js app.

### Option 5: Self-Hosted (VPS/EC2)

```bash
# SSH into server
ssh user@your-server.com

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone and setup
git clone https://github.com/your-repo/bingo-game.git
cd bingo-game/web
npm install
npm run build

# Run with PM2 (process manager)
npm i -g pm2
pm2 start "npm start" --name "bingo-app"
pm2 startup
pm2 save

# Setup reverse proxy (Nginx)
sudo nano /etc/nginx/sites-available/default
# Configure to proxy to http://localhost:3000
sudo systemctl restart nginx

# Setup SSL (Let's Encrypt)
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## 🔒 Security Configuration

### Environment Variables
```bash
# .env.production
NEXT_PUBLIC_APP_URL=https://your-domain.com
NEXT_PUBLIC_WS_URL=wss://your-domain.com/ws
NODE_ENV=production
```

### Security Headers (next.config.js)
```javascript
async headers() {
  return [
    {
      source: '/(.*)',
      headers: [
        {
          key: 'X-Content-Type-Options',
          value: 'nosniff'
        },
        {
          key: 'X-Frame-Options',
          value: 'DENY'
        },
        {
          key: 'X-XSS-Protection',
          value: '1; mode=block'
        },
        {
          key: 'Referrer-Policy',
          value: 'strict-origin-when-cross-origin'
        }
      ]
    }
  ]
}
```

## 📊 Monitoring & Analytics

### Google Analytics
1. Create property at google.com/analytics
2. Add tracking ID to `.env.production`:
   ```bash
   NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
   ```

### Sentry (Error Tracking)
```bash
npm install @sentry/nextjs

# Initialize in next.config.js
const withSentryConfig = require("@sentry/nextjs/config");

module.exports = withSentryConfig({
  // ... your config
}, {
  org: "your-org",
  project: "bingo-app",
});
```

### Uptime Monitoring
- Use service like Uptimerobot.com
- Monitor `/api/health` endpoint
- Alert on downtime

## 🎯 Performance Optimization

### Image Optimization
```tsx
import Image from 'next/image'

<Image
  src="/path/to/image.png"
  alt="Description"
  width={1920}
  height={1080}
  priority // for above-fold images
/>
```

### Code Splitting
- Next.js does this automatically
- Dynamic imports for heavy components:
```tsx
import dynamic from 'next/dynamic'
const HeavyComponent = dynamic(() => import('@/components/heavy'))
```

### Caching Strategy
```javascript
// next.config.js
module.exports = {
  onDemandEntries: {
    maxInactiveAge: 25 * 1000,
    pagesBufferLength: 5,
  },
}
```

## 🧪 Pre-Deployment Testing

```bash
# Build test
npm run build

# Type check
npx tsc --noEmit

# Lint check
npm run lint

# Local production build
npm run build
npm start
# Visit http://localhost:3000
```

## 📦 Database Setup (Optional - If Using Backend)

### Supabase Setup
1. Create project at supabase.com
2. Note API keys and URL
3. Add to `.env.production`:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxxx
   SUPABASE_SERVICE_ROLE_KEY=xxxxx
   ```

## 🚨 Troubleshooting Deployment

### Build Fails
```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

### Out of Memory
```bash
# Increase Node memory limit
NODE_OPTIONS=--max-old-space-size=4096 npm run build
```

### Slow Deploy
- Reduce bundle size
- Enable Turbopack in next.config.js
- Remove unused dependencies

### Environment Variables Not Working
- Verify they're prefixed with `NEXT_PUBLIC_` for client-side
- Rebuild after changing env vars
- Check production environment, not development

## 📈 Post-Deployment

1. **Monitor Performance**
   - Check Core Web Vitals
   - Monitor API response times
   - Track error rates

2. **User Feedback**
   - Set up feedback form
   - Monitor social media mentions
   - Track user engagement

3. **Updates & Maintenance**
   - Keep dependencies updated
   - Monitor security advisories
   - Regular backups (if database)

## 🎉 Deployment Complete!

Your Bingo game is live! Share the link:

```
🎮 Play BINGO: https://your-domain.com
```

## 📞 Support

If deployment fails:
1. Check build logs carefully
2. Verify all environment variables are set
3. Ensure Node.js version is 18+
4. Contact: sandelark@gmail.com

---

**Happy deploying! 🚀**
