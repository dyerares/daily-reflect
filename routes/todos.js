const express = require('express');
const router = express.Router();
const Todo = require('../models/Todo');

// Get all todos for today
router.get('/', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const todos = await Todo.find({ 
      created_date: today 
    }).sort({ createdAt: -1 });
    
    res.json(todos);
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

    const newTodo = new Todo({
      title,
      description: description || '',
      created_date: today
    });

    const savedTodo = await newTodo.save();
    res.status(201).json(savedTodo);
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

    const updateData = {
      completed,
      completed_at: completed ? new Date() : null
    };

    const updatedTodo = await Todo.findByIdAndUpdate(
      id, 
      updateData, 
      { new: true }
    );

    if (!updatedTodo) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    res.json(updatedTodo);
  } catch (error) {
    console.error('Error updating todo:', error);
    res.status(500).json({ error: 'Failed to update todo' });
  }
});

// Delete todo
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const deletedTodo = await Todo.findByIdAndDelete(id);

    if (!deletedTodo) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    res.json({ message: 'Todo deleted successfully' });
  } catch (error) {
    console.error('Error deleting todo:', error);
    res.status(500).json({ error: 'Failed to delete todo' });
  }
});

module.exports = router;
