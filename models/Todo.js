const mongoose = require('mongoose');

const todoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  completed: {
    type: Boolean,
    default: false
  },
  created_date: {
    type: Date,
    default: () => new Date().toISOString().split('T')[0]
  },
  completed_at: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Index untuk query berdasarkan tanggal
todoSchema.index({ created_date: 1 });

module.exports = mongoose.model('Todo', todoSchema);
