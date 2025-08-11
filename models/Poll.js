const mongoose = require('mongoose');

const optionSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
    trim: true
  },
  votes: {
    type: Number,
    default: 0
  },
  color: {
    type: String,
    default: '#3B82F6'
  }
});

const pollSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    trim: true,
    maxlength: 1000
  },
  options: [optionSchema],
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Allow anonymous polls
  },
  isPrivate: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  expiresAt: {
    type: Date,
    default: null
  },
  allowMultipleVotes: {
    type: Boolean,
    default: false
  },
  showResults: {
    type: Boolean,
    default: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  totalVotes: {
    type: Number,
    default: 0
  },
  uniqueVoters: {
    type: Number,
    default: 0
  },
  category: {
    type: String,
    enum: ['general', 'politics', 'entertainment', 'sports', 'technology', 'other'],
    default: 'general'
  },
  settings: {
    requireAuth: {
      type: Boolean,
      default: false
    },
    ipLimit: {
      type: Boolean,
      default: true
    },
    sessionLimit: {
      type: Boolean,
      default: true
    }
  }
}, {
  timestamps: true
});

// Index for better query performance
pollSchema.index({ createdAt: -1 });
pollSchema.index({ category: 1 });
pollSchema.index({ tags: 1 });
pollSchema.index({ isActive: 1, isPrivate: 1 });

// Virtual for checking if poll is expired
pollSchema.virtual('isExpired').get(function() {
  if (!this.expiresAt) return false;
  return new Date() > this.expiresAt;
});

// Method to get poll results
pollSchema.methods.getResults = function() {
  const total = this.options.reduce((sum, option) => sum + option.votes, 0);
  
  return this.options.map(option => ({
    text: option.text,
    votes: option.votes,
    percentage: total > 0 ? Math.round((option.votes / total) * 100) : 0,
    color: option.color
  }));
};

// Method to add vote
pollSchema.methods.addVote = function(optionIndex) {
  if (optionIndex >= 0 && optionIndex < this.options.length) {
    this.options[optionIndex].votes += 1;
    this.totalVotes += 1;
    return true;
  }
  return false;
};

module.exports = mongoose.model('Poll', pollSchema);

