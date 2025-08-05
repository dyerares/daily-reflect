const express = require('express');
const router = express.Router();

// Mock data untuk testing
let todos = [
  {
    _id: '1',
    title: 'Sample Todo 1',
    description: 'This is a sample todo for testing',
    completed: false,
    created_date: new Date().toISOString().split('T')[0],
    createdAt: new Date()
  },
  {
    _id: '2',
    title: 'Sample Todo 2',
    description: 'Another sample todo',
    completed: true,
    created_date: new Date().toISOString().split('T')[0],
    createdAt: new Date(),
    completed_at: new Date()
  }
];

// Get all todos for today
router.get('/', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const todayTodos = todos.filter(todo => todo.created_date === today);
    res.json(todayTodos);
  } catch (error) {
    console.error('Error fetching todos:', error);
    res.status(500).json({ error: 'Failed to fetch todos' });
  }
});

// Create new todo
router.post('/', async (req, res) => {
  try {
    const { title, description } = req.body;
    const today = new Date().toISOString().split('T')[0];
    
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const newTodo = {
      _id: Date.now().toString(),
      title,
      description: description || '',
      created_date: today,
      completed: false,
      createdAt: new Date()
    };

    todos.push(newTodo);
    res.status(201).json(newTodo);
  } catch (error) {
    console.error('Error creating todo:', error);
    res.status(500).json({ error: 'Failed to create todo' });
  }
});

// Update todo (toggle completion)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { completed } = req.body;

    const todoIndex = todos.findIndex(todo => todo._id === id);
    
    if (todoIndex === -1) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    todos[todoIndex].completed = completed;
    todos[todoIndex].completed_at = completed ? new Date() : null;

    res.json(todos[todoIndex]);
  } catch (error) {
    console.error('Error updating todo:', error);
    res.status(500).json({ error: 'Failed to update todo' });
  }
});

// Delete todo
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const todoIndex = todos.findIndex(todo => todo._id === id);

    if (todoIndex === -1) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    todos.splice(todoIndex, 1);
    res.json({ message: 'Todo deleted successfully' });
  } catch (error) {
    console.error('Error deleting todo:', error);
    res.status(500).json({ error: 'Failed to delete todo' });
  }
});

module.exports = router;
