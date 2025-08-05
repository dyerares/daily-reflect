const mongoose = require('mongoose');

const dailyStatsSchema = new mongoose.Schema({
  stat_date: {
    type: String, // Format: YYYY-MM-DD
    required: true,
    unique: true
  },
  good_habits_percentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  bad_habits_percentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  todos_completed: {
    type: Number,
    default: 0,
    min: 0
  },
  todos_total: {
    type: Number,
    default: 0,
    min: 0
  },
  overall_score: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  }
}, {
  timestamps: true
});

// Index untuk query berdasarkan tanggal
dailyStatsSchema.index({ stat_date: 1 });

module.exports = mongoose.model('DailyStats', dailyStatsSchema);
