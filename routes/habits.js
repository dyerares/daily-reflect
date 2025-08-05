const express = require('express');
const router = express.Router();
const Habit = require('../models/Habit');
const HabitLog = require('../models/HabitLog');

// Get all habits
router.get('/', async (req, res) => {
  try {
    const habits = await Habit.find().sort({ type: 1, name: 1 });
    res.json(habits);
  } catch (error) {
    console.error('Error fetching habits:', error);
    res.status(500).json({ error: 'Failed to fetch habits' });
  }
});

// Get habit logs for today
router.get('/today', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    // Get all habits
    const habits = await Habit.find().sort({ type: 1, name: 1 });
    
    // Get today's logs for all habits
    const habitLogs = await HabitLog.find({ log_date: today });
    
    // Combine habits with today's data
    const habitsWithToday = habits.map(habit => {
      const todayLog = habitLogs.find(log => log.habit_id.toString() === habit._id.toString());
      return {
        ...habit.toObject(),
        today_count: todayLog ? todayLog.count : 0,
        today_notes: todayLog ? todayLog.notes : ''
      };
    });
    
    res.json(habitsWithToday);
  } catch (error) {
    console.error('Error fetching today habits:', error);
    res.status(500).json({ error: 'Failed to fetch today habits' });
  }
});

// Create new habit
router.post('/', async (req, res) => {
  try {
    const { name, type, target_count } = req.body;
    
    if (!name || !type) {
      return res.status(400).json({ error: 'Name and type are required' });
    }

    if (!['good', 'bad'].includes(type)) {
      return res.status(400).json({ error: 'Type must be "good" or "bad"' });
    }

    const newHabit = new Habit({
      name,
      type,
      target_count: target_count || 1
    });

    const savedHabit = await newHabit.save();
    res.status(201).json(savedHabit);
  } catch (error) {
    console.error('Error creating habit:', error);
    res.status(500).json({ error: 'Failed to create habit' });
  }
});

// Log habit for today
router.post('/:id/log', async (req, res) => {
  try {
    const { id } = req.params;
    const { count, notes } = req.body;
    const today = new Date().toISOString().split('T')[0];

    // Upsert habit log
    const habitLog = await HabitLog.findOneAndUpdate(
      { habit_id: id, log_date: today },
      { 
        count: count || 1, 
        notes: notes || '' 
      },
      { 
        new: true, 
        upsert: true 
      }
    );

    // Get habit with today's data
    const habit = await Habit.findById(id);
    if (!habit) {
      return res.status(404).json({ error: 'Habit not found' });
    }

    const result = {
      ...habit.toObject(),
      today_count: habitLog.count,
      today_notes: habitLog.notes
    };

    res.json(result);
  } catch (error) {
    console.error('Error logging habit:', error);
    res.status(500).json({ error: 'Failed to log habit' });
  }
});

// Update habit
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, target_count } = req.body;

    const updatedHabit = await Habit.findByIdAndUpdate(
      id,
      { name, type, target_count },
      { new: true }
    );

    if (!updatedHabit) {
      return res.status(404).json({ error: 'Habit not found' });
    }

    res.json(updatedHabit);
  } catch (error) {
    console.error('Error updating habit:', error);
    res.status(500).json({ error: 'Failed to update habit' });
  }
});

// Delete habit
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Delete habit and all its logs
    await Promise.all([
      Habit.findByIdAndDelete(id),
      HabitLog.deleteMany({ habit_id: id })
    ]);

    res.json({ message: 'Habit deleted successfully' });
  } catch (error) {
    console.error('Error deleting habit:', error);
    res.status(500).json({ error: 'Failed to delete habit' });
  }
});

module.exports = router;
