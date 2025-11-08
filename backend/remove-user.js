// Simple script to remove users from the database
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, 'chat.db'));

const username = process.argv[2];

if (!username) {
  console.log('Usage: node remove-user.js <username>');
  console.log('Example: node remove-user.js alice');
  console.log('\nTo list all users: node remove-user.js --list');
  process.exit(1);
}

if (username === '--list') {
  db.all('SELECT id, username, created_at FROM users', [], (err, rows) => {
    if (err) {
      console.error('Error:', err);
      return;
    }
    console.log('\nRegistered Users:');
    console.log('================');
    if (rows.length === 0) {
      console.log('No users found.');
    } else {
      rows.forEach(row => {
        console.log(`ID: ${row.id} | Username: ${row.username} | Created: ${row.created_at}`);
      });
    }
    db.close();
  });
} else {
  db.get('SELECT id FROM users WHERE username = ?', [username], (err, row) => {
    if (err) {
      console.error('Error:', err);
      db.close();
      return;
    }

    if (!row) {
      console.log(`User '${username}' not found.`);
      db.close();
      return;
    }

    const userId = row.id;

    // Delete user's messages first
    db.run('DELETE FROM messages WHERE from_user_id = ? OR to_user_id = ?', [userId, userId], (err) => {
      if (err) {
        console.error('Error deleting messages:', err);
        db.close();
        return;
      }

      // Delete the user
      db.run('DELETE FROM users WHERE id = ?', [userId], (err) => {
        if (err) {
          console.error('Error deleting user:', err);
        } else {
          console.log(`✓ User '${username}' has been removed successfully.`);
        }
        db.close();
      });
    });
  });
}
