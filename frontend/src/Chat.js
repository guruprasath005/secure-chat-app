import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import { authAPI, userAPI } from './api';
import { encryptMessage, decryptMessage, getPrivateKey, clearPrivateKey } from './crypto';

function Chat({ user, onLogout }) {
  const [socket, setSocket] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState({});
  const [messageInput, setMessageInput] = useState('');
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [typing, setTyping] = useState(null);
  const [connected, setConnected] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Connect to Socket.io server
    const socketUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:3001';
    const newSocket = io(socketUrl, {
      withCredentials: true
    });

    newSocket.on('connect', () => {
      console.log('Connected to server');
      setConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
      setConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      setConnected(false);
    });

    newSocket.on('online-users', (userIds) => {
      setOnlineUsers(new Set(userIds));
    });

    newSocket.on('user-status', (data) => {
      setOnlineUsers((prev) => {
        const newSet = new Set(prev);
        if (data.online) {
          newSet.add(data.userId);
        } else {
          newSet.delete(data.userId);
        }
        return newSet;
      });
    });

    newSocket.on('private-message', async (data) => {
      const { fromUserId, fromUsername, encryptedMessage, encryptedKey, timestamp } = data;

      try {
        const privateKey = getPrivateKey();
        if (!privateKey) {
          console.error('No private key available');
          return;
        }

        const decryptedMessage = decryptMessage(encryptedMessage, encryptedKey, privateKey);

        setMessages((prev) => ({
          ...prev,
          [fromUserId]: [
            ...(prev[fromUserId] || []),
            {
              id: Date.now(),
              text: decryptedMessage,
              sender: fromUserId,
              senderName: fromUsername,
              timestamp: new Date(timestamp)
            }
          ]
        }));
      } catch (error) {
        console.error('Error decrypting message:', error);
      }
    });

    newSocket.on('message-sent', (data) => {
      // Message was successfully sent
      console.log('Message sent:', data);
    });

    newSocket.on('user-typing', (data) => {
      setTyping(data.username);
      setTimeout(() => setTyping(null), 3000);
    });

    setSocket(newSocket);

    // Load users
    loadUsers();

    return () => {
      newSocket.close();
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, selectedUser]);

  const loadUsers = async () => {
    try {
      const allUsers = await userAPI.getAllUsers();
      // Filter out current user
      const otherUsers = allUsers.filter((u) => u.id !== user.id);
      setUsers(otherUsers);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!messageInput.trim() || !selectedUser) return;

    if (!socket || !socket.connected) {
      alert('Not connected to server. Please refresh the page.');
      console.error('Socket not connected');
      return;
    }

    const messageText = messageInput;
    setMessageInput(''); // Clear input immediately for better UX

    try {
      // Get recipient's public key
      const { publicKey } = await userAPI.getPublicKey(selectedUser.id);

      // Encrypt message
      const { encryptedMessage, encryptedKey } = encryptMessage(messageText, publicKey);

      // Send encrypted message via socket
      socket.emit('private-message', {
        toUserId: selectedUser.id,
        encryptedMessage,
        encryptedKey
      });

      // Add to local messages
      setMessages((prev) => ({
        ...prev,
        [selectedUser.id]: [
          ...(prev[selectedUser.id] || []),
          {
            id: Date.now(),
            text: messageText,
            sender: user.id,
            senderName: user.username,
            timestamp: new Date()
          }
        ]
      }));
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message: ' + (error.message || 'Unknown error'));
      // Restore message input on error
      setMessageInput(messageText);
    }
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout();
      clearPrivateKey();
      if (socket) {
        socket.close();
      }
      onLogout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleTyping = () => {
    if (socket && selectedUser) {
      socket.emit('typing', { toUserId: selectedUser.id });
    }
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const currentMessages = selectedUser ? messages[selectedUser.id] || [] : [];

  return (
    <div className="chat-container">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <h3>{user.username}</h3>
          <p>
            Secure Chat <span className="encryption-badge">E2E Encrypted</span>
            {!connected && (
              <span style={{
                color: '#ea4335',
                fontSize: '12px',
                marginLeft: '8px',
                fontWeight: '500'
              }}>
                ● Disconnected
              </span>
            )}
          </p>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
        <div className="users-list">
          <h4 style={{ padding: '10px 15px', color: '#666', fontSize: '14px' }}>
            Users ({users.length})
          </h4>
          {users.map((u) => (
            <div
              key={u.id}
              className={`user-item ${selectedUser?.id === u.id ? 'active' : ''}`}
              onClick={() => setSelectedUser(u)}
            >
              <div className="user-info">
                <div className="user-avatar">
                  {u.username.charAt(0).toUpperCase()}
                </div>
                <div className="user-name">{u.username}</div>
              </div>
              <div className={`status-indicator ${onlineUsers.has(u.id) ? 'online' : ''}`} />
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="chat-area">
        {selectedUser ? (
          <>
            <div className="chat-header">
              <h3>
                {selectedUser.username}
                {onlineUsers.has(selectedUser.id) && (
                  <span style={{ color: '#4caf50', fontSize: '14px', marginLeft: '10px' }}>
                    ● Online
                  </span>
                )}
              </h3>
            </div>

            <div className="messages-container">
              {currentMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`message ${msg.sender === user.id ? 'sent' : 'received'}`}
                >
                  <div className="message-header">
                    {msg.sender === user.id ? 'You' : msg.senderName}
                  </div>
                  <div className="message-bubble">{msg.text}</div>
                  <div className="message-time">{formatTime(msg.timestamp)}</div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {typing && typing !== user.username && (
              <div className="typing-indicator">{typing} is typing...</div>
            )}

            <div className="message-input-container">
              <form className="message-input-form" onSubmit={handleSendMessage}>
                <input
                  type="text"
                  className="message-input"
                  placeholder="Type a message..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={handleTyping}
                />
                <button
                  type="submit"
                  className="send-btn"
                  disabled={!messageInput.trim()}
                >
                  Send
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="no-chat-selected">
            Select a user to start chatting
          </div>
        )}
      </div>
    </div>
  );
}

export default Chat;
