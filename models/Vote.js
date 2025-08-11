const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema({
  poll: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Poll',
    required: true
  },
  voter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Allow anonymous votes
  },
  optionIndex: {
    type: Number,
    required: true
  },
  ipAddress: {
    type: String,
    required: true
  },
  sessionId: {
    type: String,
    required: true
  },
  userAgent: {
    type: String,
    required: false
  },
  votedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate votes from same IP/session
voteSchema.index({ poll: 1, ipAddress: 1, sessionId: 1 }, { unique: true });

// Index for better query performance
voteSchema.index({ poll: 1, votedAt: -1 });
voteSchema.index({ voter: 1, votedAt: -1 });

module.exports = mongoose.model('Vote', voteSchema);

