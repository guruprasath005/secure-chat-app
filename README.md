# Secure Chat Application with End-to-End Encryption

A real-time chat application with end-to-end encryption using RSA-2048 and AES-256 hybrid encryption. Built with React, Node.js, Express, Socket.io, and SQLite.

## Features

- **End-to-End Encryption**: All messages are encrypted using hybrid encryption (RSA-2048 + AES-256)
- **Real-time Communication**: WebSocket-based messaging with Socket.io
- **User Authentication**: Secure user registration and login
- **User Presence**: See who's online in real-time
- **Google-themed UI**: Clean, professional white interface inspired by Google's design language
- **Auto-download Private Keys**: Private keys automatically download on registration for easy backup
- **Secure Key Management**: RSA key pairs generated on signup, file-based key upload on login

## Architecture

### Frontend (React)
- React for UI components
- Socket.io client for real-time communication
- node-forge for client-side encryption
- Axios for HTTP requests

### Backend (Node.js/Express)
- Express server with RESTful API
- Socket.io for WebSocket connections
- SQLite database for user data and public keys
- bcrypt for password hashing
- node-forge for RSA operations

### Encryption Flow
1. **Registration**: Generate RSA-2048 key pair (public key stored on server, private key given to user)
2. **Message Encryption**:
   - Generate random AES-256 key for each message
   - Encrypt message content with AES-256-CBC
   - Encrypt AES key with recipient's RSA public key
   - Send both encrypted message and encrypted key
3. **Message Decryption**:
   - Decrypt AES key using recipient's RSA private key
   - Decrypt message content using the AES key

## Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)

## Installation

### 1. Clone or Download the Project

```bash
cd "Secure Com System"
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

## Running the Application

### Terminal 1: Start the Backend Server

```bash
cd backend
npm start
```

The backend server will start on `http://localhost:3001`

### Terminal 2: Start the Frontend

```bash
cd frontend
npm start
```

The frontend will start on `http://localhost:3000` and automatically open in your browser.

## Usage Guide

### 1. Registration

1. Click "Create account" on the sign in page
2. Enter a username and password (minimum 6 characters)
3. Click "Create Account"
4. **IMPORTANT**: Your private key will automatically download as `username_private_key.txt`
5. **SAVE THIS FILE SECURELY** - You'll need it to decrypt your messages
6. You cannot recover your messages without this private key
7. After 3 seconds, you'll be redirected to the sign in page

### 2. Login

1. Enter your username and password
2. Click "Sign in"
3. A file picker will appear - select your private key file (`username_private_key.txt`)
4. You'll be taken to the chat interface

### 3. Sending Messages

1. Select a user from the left sidebar
2. Type your message in the input field at the bottom
3. Click "Send" or press Enter
4. Your message will be encrypted and sent in real-time

### 4. Receiving Messages

- Messages from other users will appear automatically
- All messages are decrypted locally using your private key
- Green indicator shows when a user is online

## Security Features

### Hybrid Encryption (RSA + AES)
- **RSA-2048**: Used for key exchange (encrypting the AES key)
- **AES-256-CBC**: Used for encrypting message content
- Each message uses a unique AES key for forward secrecy

### Why Hybrid Encryption?
- RSA alone is too slow for large messages
- AES alone requires secure key exchange
- Hybrid approach: Fast AES encryption + Secure RSA key exchange

### Password Security
- Passwords are hashed using bcrypt with salt
- Session-based authentication with HTTP-only cookies

### Key Management
- Private keys are stored in browser's sessionStorage
- Users must save their private key securely
- Public keys stored in database for encryption

## Project Structure

```
Secure Com System/
├── backend/
│   ├── server.js           # Main server file
│   ├── database.js         # Database operations
│   ├── package.json        # Backend dependencies
│   └── chat.db            # SQLite database (created on first run)
├── frontend/
│   ├── public/
│   │   └── index.html     # HTML template
│   ├── src/
│   │   ├── App.js         # Main React component
│   │   ├── Auth.js        # Authentication component
│   │   ├── Chat.js        # Chat interface component
│   │   ├── crypto.js      # Encryption utilities
│   │   ├── api.js         # API client
│   │   ├── App.css        # Styles
│   │   └── index.js       # React entry point
│   └── package.json       # Frontend dependencies
└── README.md              # This file
```

## API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - Login user
- `POST /api/logout` - Logout user
- `GET /api/user` - Get current user

### Users
- `GET /api/users` - Get all users with online status
- `GET /api/users/:userId/public-key` - Get user's public key

### WebSocket Events

#### Client → Server
- `private-message` - Send encrypted message
- `typing` - Send typing indicator

#### Server → Client
- `online-users` - List of online user IDs
- `user-status` - User online/offline status change
- `private-message` - Receive encrypted message
- `message-sent` - Confirmation of sent message
- `user-typing` - Typing indicator

## Testing the Application

### Test with Multiple Users

1. Open the app in one browser: `http://localhost:3000`
2. Register a user (e.g., "alice")
3. Save alice's private key
4. Open the app in another browser or incognito window
5. Register another user (e.g., "bob")
6. Save bob's private key
7. Send messages between alice and bob
8. Messages are encrypted end-to-end!

### Verify Encryption

1. Open browser Developer Tools (F12)
2. Go to Network tab
3. Filter by "WS" (WebSocket)
4. Send a message
5. You'll see the message is encrypted in transit

## Production Considerations

This is a demonstration application. For production use, consider:

1. **HTTPS**: Use SSL/TLS for all connections
2. **Key Storage**: Implement more secure key storage (e.g., hardware security modules)
3. **Key Backup**: Implement secure key backup and recovery
4. **Authentication**: Add 2FA, stronger password requirements
5. **Rate Limiting**: Prevent abuse and spam
6. **Message History**: Implement encrypted message persistence
7. **File Sharing**: Add encrypted file transfer
8. **Group Chats**: Implement group encryption schemes
9. **Database**: Use PostgreSQL or MySQL for production
10. **Environment Variables**: Use .env files for configuration
11. **Error Handling**: More robust error handling and logging
12. **Input Validation**: Comprehensive input sanitization
13. **Session Management**: Redis for session storage in scaled environments

## Troubleshooting

### Port Already in Use
If port 3000 or 3001 is already in use:
- Backend: Change PORT in `backend/server.js`
- Frontend: Create `.env` file with `PORT=3002` in frontend folder

### Connection Issues
- Ensure both backend and frontend are running
- Check firewall settings
- Verify URLs in `frontend/src/api.js` match your backend

### Private Key Issues
- Private key file is automatically downloaded during registration
- Check your Downloads folder for `username_private_key.txt`
- Private key is stored in browser sessionStorage after upload (cleared on tab close)
- For testing, you can register a new user if you lose the key file
- Keep your private key file in a secure location

### Database Issues
- Delete `backend/chat.db` to reset the database
- Restart the backend server

## Technology Stack

- **Frontend**: React 18, Socket.io-client, node-forge, Axios
- **Backend**: Node.js, Express, Socket.io, better-sqlite3, bcrypt, node-forge
- **Database**: SQLite
- **Encryption**: RSA-2048 (OAEP), AES-256 (CBC mode)

## License

This project is for educational purposes. Use at your own risk.

## Author

Built with security and simplicity in mind for demonstrating end-to-end encryption in real-time chat applications.
