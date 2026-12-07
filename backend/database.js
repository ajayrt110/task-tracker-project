const sqlite3 = require('sqlite3').verbose();  //Enables detailed stack traces and error logs so you get helpful messages if something goes wrong.
const path = require('path');

// 1. Define where the database file will live
const dbPath = path.resolve(__dirname, 'tasks.db');  //__dirname is a Node.js global variable holding the absolute folder path where database.js lives. This ensures the database file tasks.db is always created inside your backend folder.

// 2. Connect to (or create) the database file;   If tasks.db doesn't exist, SQLite automatically creates the empty file and opens a connection.
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to SQLite database:', err.message);
  } else {
    console.log('Connected to SQLite database: tasks.db');
  }
});

// 3. Create the tasks table if it does not already exist
//db.serialize(...): Tells SQLite to run queries sequentially one after another, ensuring the table is created before anything tries to query it.
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      isCompleted INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

module.exports = db; // Exports this connection so server.js can import and use it.