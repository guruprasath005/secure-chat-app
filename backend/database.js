const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, 'chat.db'), (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
  }
});

// Initialize database schema
function initDatabase() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Users table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          public_key TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) {
          console.error('Error creating users table:', err);
          reject(err);
        }
      });

      // Messages table
      db.run(`
        CREATE TABLE IF NOT EXISTS messages (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          from_user_id INTEGER NOT NULL,
          to_user_id INTEGER NOT NULL,
          encrypted_message TEXT NOT NULL,
          encrypted_key TEXT NOT NULL,
          timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (from_user_id) REFERENCES users(id),
          FOREIGN KEY (to_user_id) REFERENCES users(id)
        )
      `, (err) => {
        if (err) {
          console.error('Error creating messages table:', err);
          reject(err);
        } else {
          console.log('Database initialized successfully');
          resolve();
        }
      });
    });
  });
}

// User operations
const userOps = {
  create: (username, passwordHash, publicKey) => {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO users (username, password_hash, public_key) VALUES (?, ?, ?)',
        [username, passwordHash, publicKey],
        function(err) {
          if (err) {
            reject(err);
          } else {
            resolve({ lastInsertRowid: this.lastID });
          }
        }
      );
    });
  },

  findByUsername: (username) => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE username = ?', [username], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  },

  findById: (id) => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  },

  getAllUsers: () => {
    return new Promise((resolve, reject) => {
      db.all('SELECT id, username, public_key FROM users', [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  },

  getPublicKey: (userId) => {
    return new Promise((resolve, reject) => {
      db.get('SELECT public_key FROM users WHERE id = ?', [userId], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row ? row.public_key : null);
        }
      });
    });
  }
};

// Message operations
const messageOps = {
  save: (fromUserId, toUserId, encryptedMessage, encryptedKey) => {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO messages (from_user_id, to_user_id, encrypted_message, encrypted_key) VALUES (?, ?, ?, ?)',
        [fromUserId, toUserId, encryptedMessage, encryptedKey],
        function(err) {
          if (err) {
            reject(err);
          } else {
            resolve({ lastInsertRowid: this.lastID });
          }
        }
      );
    });
  },

  getConversation: (userId1, userId2, limit = 50) => {
    return new Promise((resolve, reject) => {
      db.all(
        `
        SELECT m.*, u1.username as from_username, u2.username as to_username
        FROM messages m
        JOIN users u1 ON m.from_user_id = u1.id
        JOIN users u2 ON m.to_user_id = u2.id
        WHERE (m.from_user_id = ? AND m.to_user_id = ?)
           OR (m.from_user_id = ? AND m.to_user_id = ?)
        ORDER BY m.timestamp DESC
        LIMIT ?
        `,
        [userId1, userId2, userId2, userId1, limit],
        (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        }
      );
    });
  }
};

module.exports = {
  db,
  initDatabase,
  userOps,
  messageOps
};
