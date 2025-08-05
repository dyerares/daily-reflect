const express = require('express');
const router = express.Router();
const Habit = require('../models/Habit');
const HabitLog = require('../models/HabitLog');
const Todo = require('../models/Todo');
const DailyStats = require('../models/DailyStats');

// Calculate and update daily statistics
async function calculateDailyStats(date) {
  try {
    // Get good habits completion percentage
    const goodHabits = await Habit.find({ type: 'good' });
    let goodHabitsPercentage = 0;
    
    if (goodHabits.length > 0) {
      const goodHabitsLogs = await HabitLog.find({
        habit_id: { $in: goodHabits.map(h => h._id) },
        log_date: date
      });
      
      const completedGoodHabits = goodHabits.filter(habit => {
        const log = goodHabitsLogs.find(l => l.habit_id.toString() === habit._id.toString());
        return log && log.count >= habit.target_count;
      }).length;
      
      goodHabitsPercentage = (completedGoodHabits / goodHabits.length) * 100;
    }

    // Get bad habits avoidance percentage
    const badHabits = await Habit.find({ type: 'bad' });
    let badHabitsPercentage = 100; // Start with 100% (avoiding all bad habits)
    
    if (badHabits.length > 0) {
      const badHabitsLogs = await HabitLog.find({
        habit_id: { $in: badHabits.map(h => h._id) },
        log_date: date
      });
      
      const avoidedBadHabits = badHabits.filter(habit => {
        const log = badHabitsLogs.find(l => l.habit_id.toString() === habit._id.toString());
        return !log || log.count === 0;
      }).length;
      
      badHabitsPercentage = (avoidedBadHabits / badHabits.length) * 100;
    }

    // Get todos completion
    const todosTotal = await Todo.countDocuments({ created_date: date });
    const todosCompleted = await Todo.countDocuments({ 
      created_date: date, 
      completed: true 
    });

    // Calculate overall score
    const overallScore = (goodHabitsPercentage * 0.4) + (badHabitsPercentage * 0.4) + 
                        (todosTotal > 0 ? (todosCompleted / todosTotal) * 100 * 0.2 : 0);

    // Insert or update daily stats
    const dailyStats = await DailyStats.findOneAndUpdate(
      { stat_date: date },
      {
        good_habits_percentage: goodHabitsPercentage,
        bad_habits_percentage: badHabitsPercentage,
        todos_completed: todosCompleted,
        todos_total: todosTotal,
        overall_score: overallScore
      },
      { new: true, upsert: true }
    );

    return {
      date,
      good_habits_percentage: goodHabitsPercentage,
      bad_habits_percentage: badHabitsPercentage,
      todos_completed: todosCompleted,
      todos_total: todosTotal,
      overall_score: overallScore
    };

  } catch (error) {
    throw error;
  }
}

// Get today's statistics
router.get('/today', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const stats = await calculateDailyStats(today);
    res.json(stats);
  } catch (error) {
    console.error('Error calculating today stats:', error);
    res.status(500).json({ error: 'Failed to calculate statistics' });
  }
});

// Get weekly statistics
router.get('/weekly', async (req, res) => {
  try {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 6); // Last 7 days

    const startDateString = startDate.toISOString().split('T')[0];
    const endDateString = endDate.toISOString().split('T')[0];

    const stats = await DailyStats.find({
      stat_date: { 
        $gte: startDateString, 
        $lte: endDateString 
      }
    }).sort({ stat_date: 1 });

    // Calculate weekly averages
    const weeklyAverage = {
      good_habits_avg: stats.length > 0 ? stats.reduce((sum, day) => sum + day.good_habits_percentage, 0) / stats.length : 0,
      bad_habits_avg: stats.length > 0 ? stats.reduce((sum, day) => sum + day.bad_habits_percentage, 0) / stats.length : 0,
      overall_avg: stats.length > 0 ? stats.reduce((sum, day) => sum + day.overall_score, 0) / stats.length : 0,
      days: stats
    };

    res.json(weeklyAverage);
  } catch (error) {
    console.error('Error fetching weekly stats:', error);
    res.status(500).json({ error: 'Failed to fetch weekly statistics' });
  }
});

// Get monthly statistics
router.get('/monthly', async (req, res) => {
  try {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 29); // Last 30 days

    const startDateString = startDate.toISOString().split('T')[0];
    const endDateString = endDate.toISOString().split('T')[0];

    const stats = await DailyStats.find({
      stat_date: { 
        $gte: startDateString, 
        $lte: endDateString 
      }
    }).sort({ stat_date: 1 });

    // Calculate monthly averages
    let bestDay = null;
    let worstDay = null;
    
    if (stats.length > 0) {
      bestDay = stats.reduce((best, day) => day.overall_score > best.overall_score ? day : best);
      worstDay = stats.reduce((worst, day) => day.overall_score < worst.overall_score ? day : worst);
    }

    const monthlyAverage = {
      good_habits_avg: stats.length > 0 ? stats.reduce((sum, day) => sum + day.good_habits_percentage, 0) / stats.length : 0,
      bad_habits_avg: stats.length > 0 ? stats.reduce((sum, day) => sum + day.bad_habits_percentage, 0) / stats.length : 0,
      overall_avg: stats.length > 0 ? stats.reduce((sum, day) => sum + day.overall_score, 0) / stats.length : 0,
      days: stats,
      best_day: bestDay,
      worst_day: worstDay
    };

    res.json(monthlyAverage);
  } catch (error) {
    console.error('Error fetching monthly stats:', error);
    res.status(500).json({ error: 'Failed to fetch monthly statistics' });
  }
});

// Get statistics for a specific date range
router.get('/range', async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    if (!start_date || !end_date) {
      return res.status(400).json({ error: 'start_date and end_date are required' });
    }

    const stats = await DailyStats.find({
      stat_date: { 
        $gte: start_date, 
        $lte: end_date 
      }
    }).sort({ stat_date: 1 });

    res.json(stats);
  } catch (error) {
    console.error('Error fetching range stats:', error);
    res.status(500).json({ error: 'Failed to fetch statistics for date range' });
  }
});

// Force recalculate statistics for a specific date
router.post('/recalculate/:date', async (req, res) => {
  try {
    const { date } = req.params;
    const stats = await calculateDailyStats(date);
    res.json(stats);
  } catch (error) {
    console.error('Error recalculating stats:', error);
    res.status(500).json({ error: 'Failed to recalculate statistics' });
  }
});

module.exports = router;
