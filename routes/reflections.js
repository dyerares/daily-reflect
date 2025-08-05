const express = require('express');
const router = express.Router();
const Reflection = require('../models/Reflection');

// Get reflection for today
router.get('/today', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const reflection = await Reflection.findOne({ reflection_date: today });
    
    res.json(reflection);
  } catch (error) {
    console.error('Error fetching today reflection:', error);
    res.status(500).json({ error: 'Failed to fetch reflection' });
  }
});

// Get all reflections
router.get('/', async (req, res) => {
  try {
    const { limit = 30 } = req.query;
    const reflections = await Reflection.find()
      .sort({ reflection_date: -1 })
      .limit(parseInt(limit));
    
    res.json(reflections);
  } catch (error) {
    console.error('Error fetching reflections:', error);
    res.status(500).json({ error: 'Failed to fetch reflections' });
  }
});

// Create or update reflection for today
router.post('/', async (req, res) => {
  try {
    const { content, mood_rating } = req.body;
    const today = new Date().toISOString().split('T')[0];
    
    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    if (mood_rating && (mood_rating < 1 || mood_rating > 10)) {
      return res.status(400).json({ error: 'Mood rating must be between 1 and 10' });
    }

    const reflection = await Reflection.findOneAndUpdate(
      { reflection_date: today },
      { 
        content, 
        mood_rating: mood_rating || null 
      },
      { 
        new: true, 
        upsert: true 
      }
    );

    res.json(reflection);
  } catch (error) {
    console.error('Error saving reflection:', error);
    res.status(500).json({ error: 'Failed to save reflection' });
  }
});

// Get reflection by date
router.get('/:date', async (req, res) => {
  try {
    const { date } = req.params;
    const reflection = await Reflection.findOne({ reflection_date: date });
    
    if (!reflection) {
      return res.status(404).json({ error: 'Reflection not found' });
    }
    
    res.json(reflection);
  } catch (error) {
    console.error('Error fetching reflection:', error);
    res.status(500).json({ error: 'Failed to fetch reflection' });
  }
});

// Delete reflection
router.delete('/:date', async (req, res) => {
  try {
    const { date } = req.params;
    
    const deletedReflection = await Reflection.findOneAndDelete({ reflection_date: date });

    if (!deletedReflection) {
      return res.status(404).json({ error: 'Reflection not found' });
    }

    res.json({ message: 'Reflection deleted successfully' });
  } catch (error) {
    console.error('Error deleting reflection:', error);
    res.status(500).json({ error: 'Failed to delete reflection' });
  }
});

module.exports = router;
