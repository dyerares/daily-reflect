const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
// Always use mock database for Vercel deployment
const connectDB = require('./config/database-mock');

const app = express();
const PORT = process.env.PORT || 3010;

// Connect to Mock Database (no real MongoDB needed)
connectDB();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Routes
app.get('/', (req, res) => {
  res.render('index', { title: 'Daily Reflect - Habit Tracker' });
});

// API Routes (using mock data)
app.use('/api/todos', require('./routes/todos-mock'));
// app.use('/api/habits', require('./routes/habits'));
// app.use('/api/reflections', require('./routes/reflections'));
// app.use('/api/statistics', require('./routes/statistics'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

module.exports = app;
