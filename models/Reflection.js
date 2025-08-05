const mongoose = require('mongoose');

const reflectionSchema = new mongoose.Schema({
  reflection_date: {
    type: String, // Format: YYYY-MM-DD
    required: true,
    unique: true
  },
  content: {
    type: String,
    required: true,
    trim: true
  },
  mood_rating: {
    type: Number,
    min: 1,
    max: 10,
    default: null
  }
}, {
  timestamps: true
});

// Index untuk query berdasarkan tanggal
reflectionSchema.index({ reflection_date: 1 });

module.exports = mongoose.model('Reflection', reflectionSchema);
