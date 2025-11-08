import React, { useState } from 'react';
import { authAPI } from './api';
import { generateRSAKeyPair, storePrivateKey } from './crypto';

function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Function to download private key as a file
  const downloadPrivateKey = (privateKey, username) => {
    const blob = new Blob([privateKey], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${username}_private_key.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!username || !password) {
      setError('Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        // Login
        const response = await authAPI.login(username, password);

        // User needs to upload their private key file
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = '.txt';

        fileInput.onchange = async (e) => {
          const file = e.target.files[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
              const privateKey = event.target.result;
              storePrivateKey(privateKey);
              onLogin(response.user);
            };
            reader.onerror = () => {
              setError('Failed to read private key file');
              setLoading(false);
            };
            reader.readAsText(file);
          } else {
            setError('You need to provide your private key file to decrypt messages');
            setLoading(false);
          }
        };

        fileInput.click();
      } else {
        // Register
        setSuccess('Generating encryption keys...');

        // Generate RSA key pair
        const { publicKey, privateKey } = generateRSAKeyPair();

        // Register user with public key
        await authAPI.register(username, password, publicKey);

        // Automatically download private key
        downloadPrivateKey(privateKey, username);

        setSuccess('Registration successful! Your private key has been downloaded. Please save it securely and use it to login.');

        // Show info message
        setTimeout(() => {
          setIsLogin(true);
          setPassword('');
          setSuccess('');
        }, 3000);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred');
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-header">
        <div className="auth-logo">
          <div className="lock-icon">
            <div className="lock-keyhole"></div>
          </div>
        </div>
        <h2>{isLogin ? 'Sign in' : 'Create Account'}</h2>
        <p className="auth-subtitle">
          {isLogin ? 'to continue to Secure Chat' : 'Join Secure Chat'}
        </p>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
            disabled={loading}
            autoComplete="username"
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            disabled={loading}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? 'Processing...' : isLogin ? 'Sign in' : 'Create Account'}
        </button>
      </form>

      <div className="info-text">
        {isLogin ? "Don't have an account? " : "Already have an account? "}
        <button
          className="link-button"
          onClick={() => {
            setIsLogin(!isLogin);
            setError('');
            setSuccess('');
          }}
          disabled={loading}
        >
          {isLogin ? 'Create account' : 'Sign in'}
        </button>
      </div>

      {!isLogin && (
        <div className="info-box">
          Your private encryption key will be automatically downloaded after registration.
          Please save it securely - you'll need it to decrypt your messages.
        </div>
      )}

      {isLogin && (
        <div className="info-box">
          You'll be asked to upload your private key file after signing in to decrypt your messages.
        </div>
      )}
    </div>
  );
}

export default Auth;
