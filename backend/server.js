const db = require('./database'); //importing the database connection that we created in database.js (Imports our SQLite setup)

const express = require('express'); 
//require(...) is Node.js's built-in way of importing external libraries that you previously downloaded via npm install.

const cors = require('cors');
//Think of express and cors as pre-built toolboxes someone else wrote. 
// Instead of building an HTTP server engine from scratch in raw C++ or low-level sockets, you import express to handle network traffic for you.

const app = express();
const PORT = 3000;

// Middleware
app.use(cors()); // Allows incoming requests from other ports/domains (e.g., Angular on 4200) ; app.use(...) registers middleware globally for every incoming request.
app.use(express.json()); // Parses incoming request bodies containing JSON (node.js manually parses everything , instead,express js uses this to automatically parse from buffer to json)

// Test Route
app.get('/api/test', (req, res) => {
  res.json({ message: 'Hello from the backend server!' });
});


//CRUD
// 1. GET ALL TASKS
app.get('/api/tasks', (req, res) => {
  const sql = 'SELECT * FROM tasks ORDER BY createdAt DESC';
  
  db.all(sql, [], (err, rows) => {  //*db.all- Used for SELECT queries where you expect multiple rows back. SQLite runs the query and places the records into the rows array.
    if (err) {
      return res.status(500).json({ error: err.message });   //500- An HTTP status code meaning Internal Server Error. If the database fails, we inform the client.
    }
    res.json(rows);
  });
});


// 2. CREATE A NEW TASK
app.post('/api/tasks', (req, res) => {
  const { title } = req.body;

  // Validation: ensure title is not empty
  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' });  //Before touching the database, the server checks if the client sent valid data. If title is missing or empty, it stops immediately and replies with status 400.
  }   

  //Instead of concatenating user strings directly (INSERT INTO tasks VALUES (' + title + ')), we use ? as a placeholder.
  const sql = 'INSERT INTO tasks (title) VALUES (?)';  //Except title all other colums are autofilled ,so we only specify 'title'
  
  // *db.run is used for queries that mutate data without returning rows
  db.run(sql, [title.trim()], function (err) {  //SQLite treats whatever is passed in the array [title.trim()] strictly as literal text, preventing SQL Injection attacks.
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    // this.lastID contains the auto-incremented ID assigned by SQLite
    res.status(201).json({
      id: this.lastID,
      title: title.trim(),
      isCompleted: 0
    });
  });
});





// 3. UPDATE TASK STATUS (Toggle Complete)
app.patch('/api/tasks/:id', (req, res) => {// :id-- The colon : tells Express that this segment of the URL is dynamic. Express extracts that value and makes it accessible through req.params.id.
  const { id } = req.params;
  const { isCompleted } = req.body;

  // Validation: ensure isCompleted is provided (0 or 1, or boolean)
  if (isCompleted === undefined) {
    return res.status(400).json({ error: 'isCompleted field is required' });
  }

  // Convert boolean true/false to integer 1/0 for SQLite   // the input from client(ui angular) can also be json 1/0 which will be converted into integer 1/0
  const completedValue = isCompleted ? 1 : 0;
  const sql = 'UPDATE tasks SET isCompleted = ? WHERE id = ?';

  db.run(sql, [completedValue, id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    // this.changes shows how many database rows were affected
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({ message: 'Task updated successfully', id, isCompleted: completedValue });
  });
});

// 4. DELETE A TASK
app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'DELETE FROM tasks WHERE id = ?';

  db.run(sql, [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({ message: 'Task deleted successfully', id });
  });
});




// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});


//Important things to study and memorize
// REST Architecture


//Before Node.js was created, JavaScript could only run inside web browsers (like Chrome or Firefox).
//Node.js took Google Chrome's V8 JavaScript engine and wrapped it in C++ so it could run directly on your computer's operating system.
//Node gives JavaScript the power to do backend tasks: open local files, bind to network ports, interact with hardware, and access databases.
//Express is a web framework built on top of Node.js.
//While Node.js provides the engine to run JavaScript, building a web server using pure Node.js requires tedious, low-level boilerplate. Express is a library written in JavaScript that sits inside Node.js to simplify building APIs.


//Promise v Observable ?