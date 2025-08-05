const mongoose = require('mongoose');

const habitLogSchema = new mongoose.Schema({
  habit_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Habit',
    required: true
  },
  log_date: {
    type: String, // Format: YYYY-MM-DD
    required: true
  },
  count: {
    type: Number,
    default: 1,
    min: 0
  },
  notes: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true
});

// Compound index untuk memastikan unique habit per tanggal
habitLogSchema.index({ habit_id: 1, log_date: 1 }, { unique: true });

module.exports = mongoose.model('HabitLog', habitLogSchema);
