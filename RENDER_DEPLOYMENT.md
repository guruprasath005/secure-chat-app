# Deploy to Render - Step by Step Guide

This guide will help you deploy your Secure Chat app to Render (completely free!).

## Prerequisites

- [ ] GitHub account
- [ ] Render account (sign up at https://render.com)
- [ ] Your code pushed to GitHub

## Part 1: Push Code to GitHub

**Step 1: Initialize Git (if not done)**
```bash
cd "/Users/guruprasath/Documents/Secure Com System"
git init
git add .
git commit -m "Initial commit - Secure Chat App"
```

**Step 2: Create GitHub Repository**
1. Go to https://github.com/new
2. Create a new repository (e.g., "secure-chat-app")
3. Don't initialize with README (we already have code)

**Step 3: Push to GitHub**
```bash
git remote add origin https://github.com/YOUR-USERNAME/secure-chat-app.git
git branch -M main
git push -u origin main
```

---

## Part 2: Deploy Backend to Render

**Step 1: Sign in to Render**
- Go to https://dashboard.render.com
- Sign in with GitHub

**Step 2: Create New Web Service**
1. Click **"New +"** → **"Web Service"**
2. Connect your GitHub repository
3. Click **"Connect"** next to your secure-chat-app repo

**Step 3: Configure Backend Service**

Fill in the following:

| Field | Value |
|-------|-------|
| **Name** | `secure-chat-backend` |
| **Region** | Choose closest to you |
| **Branch** | `main` |
| **Root Directory** | `backend` |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Instance Type** | `Free` |

**Step 4: Add Environment Variables**

Click **"Advanced"** → **"Add Environment Variable"**

Add these variables:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `SESSION_SECRET` | (generate random string: `openssl rand -base64 32`) |

**Step 5: Deploy!**
1. Click **"Create Web Service"**
2. Wait 2-3 minutes for deployment
3. Once deployed, copy your backend URL (e.g., `https://secure-chat-backend.onrender.com`)

⚠️ **Important:** Save this URL! You'll need it for the frontend.

---

## Part 3: Deploy Frontend to Render

**Step 1: Create New Static Site**
1. Click **"New +"** → **"Static Site"**
2. Select your GitHub repository again

**Step 2: Configure Frontend Service**

| Field | Value |
|-------|-------|
| **Name** | `secure-chat-frontend` |
| **Region** | Same as backend |
| **Branch** | `main` |
| **Root Directory** | `frontend` |
| **Build Command** | `npm install && npm run build` |
| **Publish Directory** | `build` |

**Step 3: Add Environment Variable**

Click **"Advanced"** → **"Add Environment Variable"**

| Key | Value |
|-----|-------|
| `REACT_APP_BACKEND_URL` | Your backend URL from Part 2 (e.g., `https://secure-chat-backend.onrender.com`) |

**Step 4: Deploy!**
1. Click **"Create Static Site"**
2. Wait 2-3 minutes for build and deployment
3. Once deployed, you'll get your frontend URL (e.g., `https://secure-chat-frontend.onrender.com`)

---

## Part 4: Update Backend with Frontend URL

**Step 1: Go to Backend Service**
1. In Render dashboard, click on `secure-chat-backend`
2. Go to **"Environment"** tab

**Step 2: Add Frontend URL**
1. Click **"Add Environment Variable"**

| Key | Value |
|-----|-------|
| `FRONTEND_URL` | Your frontend URL from Part 3 (e.g., `https://secure-chat-frontend.onrender.com`) |

2. Click **"Save Changes"**
3. Backend will automatically redeploy (wait 1-2 minutes)

---

## Part 5: Test Your App! 🎉

1. Visit your frontend URL: `https://secure-chat-frontend.onrender.com`
2. Create an account
3. Open in incognito mode and create another account
4. Start chatting with end-to-end encryption!

---

## Important Notes

### Free Tier Limitations

⚠️ **Render free tier sleeps after 15 minutes of inactivity**
- First request after sleep takes 30-60 seconds to wake up
- Subsequent requests are instant
- Upgrade to paid plan ($7/mo) to avoid sleep

### Database Note

⚠️ **SQLite doesn't persist on Render free tier**
- Files are wiped when service restarts/redeploys
- For production, upgrade to PostgreSQL (see below)

---

## Upgrade to PostgreSQL (Recommended for Production)

If you want persistent data:

**Step 1: Create PostgreSQL Database**
1. In Render dashboard, click **"New +"** → **"PostgreSQL"**
2. Name: `secure-chat-db`
3. Plan: Free
4. Click **"Create Database"**

**Step 2: Install PostgreSQL Package**
```bash
cd backend
npm install pg
```

**Step 3: Update database.js** (I can help you with this if needed)

**Step 4: Add Database URL to Backend**
1. Copy the "Internal Database URL" from PostgreSQL database
2. Add to backend environment variables:
   - Key: `DATABASE_URL`
   - Value: (paste the internal URL)

---

## Troubleshooting

### Backend won't start
- Check logs in Render dashboard
- Verify all environment variables are set
- Make sure `npm start` works locally

### Frontend can't connect to backend
- Verify `REACT_APP_BACKEND_URL` is set correctly
- Check backend is running (visit backend URL in browser)
- Look for CORS errors in browser console

### Database issues
- SQLite won't persist on Render free tier
- Use PostgreSQL for production data

### Session/Login issues
- Make sure `SESSION_SECRET` is set
- Check cookies are enabled
- Verify `sameSite` and `secure` cookie settings

---

## Your Live URLs

After deployment, save these:

- **Frontend:** https://secure-chat-frontend.onrender.com
- **Backend:** https://secure-chat-backend.onrender.com

---

## Updating Your App

When you make changes:

```bash
git add .
git commit -m "Description of changes"
git push
```

Render will automatically detect the push and redeploy! 🚀

---

## Cost Summary

| Service | Cost |
|---------|------|
| Backend Web Service | Free |
| Frontend Static Site | Free |
| PostgreSQL (optional) | Free (1GB) |
| **Total** | **$0/month** |

To remove sleep on backend: **$7/month**

---

Need help? I'm here to assist with any step!
