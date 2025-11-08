# Quick Start Guide

Get your secure chat application running in 2 minutes!

## Step 1: Start the Backend Server

Open a terminal and run:

```bash
cd "/Users/guruprasath/Documents/Secure Com System/backend"
npm start
```

You should see:
```
Server running on port 3001
WebSocket server ready
Connected to SQLite database
Database initialized successfully
```

Keep this terminal open!

## Step 2: Start the Frontend

Open a **NEW** terminal window and run:

```bash
cd "/Users/guruprasath/Documents/Secure Com System/frontend"
npm start
```

The browser will automatically open to `http://localhost:3000`

## Step 3: Test with Multiple Users

### Create First User (Alice)
1. Click "Create account"
2. Username: `alice`
3. Password: `password123`
4. Click "Create Account"
5. **IMPORTANT**: Your private key file (`alice_private_key.txt`) will automatically download
6. Save this file in a secure location
7. After 3 seconds, you'll be redirected to the sign in page
8. Click "Sign in" and log in as alice
9. When prompted, select and upload the `alice_private_key.txt` file

### Create Second User (Bob)
1. Open a new browser window (or incognito mode)
2. Go to `http://localhost:3000`
3. Click "Create account"
4. Username: `bob`
5. Password: `password123`
6. Click "Create Account"
7. **IMPORTANT**: Bob's private key file (`bob_private_key.txt`) will automatically download
8. Save this file securely
9. After 3 seconds, click "Sign in" and log in as bob
10. When prompted, upload the `bob_private_key.txt` file

### Send Encrypted Messages
1. In Alice's window, select "bob" from the user list
2. Type a message and click Send
3. In Bob's window, you'll see the decrypted message instantly!
4. All messages are encrypted end-to-end with RSA-2048 + AES-256

## Features to Try

- **Real-time messaging**: Messages appear instantly
- **Online status**: Green dot shows when users are online
- **Encrypted**: All messages use hybrid encryption
- **Secure**: Private keys never leave your browser

## Troubleshooting

### Backend won't start
- Make sure port 3001 is not in use
- Check you're in the correct directory

### Frontend won't start
- Make sure port 3000 is not in use
- Ensure backend is running first

### Can't decrypt messages
- Make sure you saved and entered the correct private key
- Private keys are unique per user registration

## Security Note

This is a demonstration application. In production:
- Use HTTPS for all connections
- Implement secure key backup
- Add 2FA authentication
- Use environment variables for secrets

## Need Help?

Check the full README.md for detailed information about:
- Architecture
- API endpoints
- Security features
- Production considerations

Enjoy your secure chat! 🔒
