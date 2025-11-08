#!/bin/bash

echo "🚀 Secure Chat - Render Deployment Helper"
echo "=========================================="
echo ""

# Check if git is initialized
if [ ! -d .git ]; then
    echo "📦 Initializing Git repository..."
    git init
    echo "✅ Git initialized"
else
    echo "✅ Git already initialized"
fi

# Add all files
echo ""
echo "📝 Adding files to git..."
git add .

# Commit
echo ""
echo "💾 Creating commit..."
read -p "Enter commit message (or press Enter for default): " commit_msg
if [ -z "$commit_msg" ]; then
    commit_msg="Deploy to Render - Secure Chat App"
fi
git commit -m "$commit_msg"

echo ""
echo "=========================================="
echo "✅ Local git setup complete!"
echo ""
echo "Next steps:"
echo "1. Create a GitHub repository at: https://github.com/new"
echo "2. Run these commands (replace YOUR-USERNAME):"
echo ""
echo "   git remote add origin https://github.com/YOUR-USERNAME/secure-chat-app.git"
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
echo "3. Then follow RENDER_DEPLOYMENT.md for deployment steps"
echo "=========================================="
