const express = require('express');
const { body, validationResult } = require('express-validator');
const Poll = require('../models/Poll');
const Vote = require('../models/Vote');
const { auth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/polls
// @desc    Create a new poll
// @access  Public (with optional auth)
router.post('/', optionalAuth, [
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be between 1 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must be less than 1000 characters'),
  body('options')
    .isArray({ min: 2, max: 10 })
    .withMessage('Poll must have between 2 and 10 options'),
  body('options.*.text')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Option text must be between 1 and 100 characters'),
  body('isPrivate')
    .optional()
    .isBoolean()
    .withMessage('isPrivate must be a boolean'),
  body('expiresAt')
    .optional()
    .custom((value) => {
      if (value === '' || value === null || value === undefined) {
        return true; // Allow empty values
      }
      if (!Date.parse(value)) {
        throw new Error('expiresAt must be a valid date');
      }
      return true;
    })
    .withMessage('expiresAt must be a valid date'),
  body('allowMultipleVotes')
    .optional()
    .isBoolean()
    .withMessage('allowMultipleVotes must be a boolean'),
  body('showResults')
    .optional()
    .isBoolean()
    .withMessage('showResults must be a boolean'),
  body('category')
    .optional()
    .isIn(['general', 'politics', 'entertainment', 'sports', 'technology', 'other'])
    .withMessage('Invalid category'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('settings.requireAuth')
    .optional()
    .isBoolean()
    .withMessage('requireAuth must be a boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title,
      description,
      options,
      isPrivate = false,
      expiresAt,
      allowMultipleVotes = false,
      showResults = true,
      category = 'general',
      tags = [],
      settings = {}
    } = req.body;

    // Check if private poll requires authentication
    if (isPrivate && !req.user) {
      return res.status(401).json({ message: 'Authentication required for private polls' });
    }

    // Check if poll requires authentication
    if (settings.requireAuth && !req.user) {
      return res.status(401).json({ message: 'Authentication required for this poll' });
    }

    const poll = new Poll({
      title,
      description,
      options: options.map((option, index) => ({
        text: option.text,
        color: option.color || getDefaultColor(index)
      })),
      creator: req.user ? req.user.id : null,
      isPrivate,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      allowMultipleVotes,
      showResults,
      category,
      tags: tags.slice(0, 10), // Limit to 10 tags
      settings: {
        requireAuth: settings.requireAuth || false,
        ipLimit: settings.ipLimit !== false,
        sessionLimit: settings.sessionLimit !== false
      }
    });

    await poll.save();

    // Emit socket event for new poll
    const io = req.app.get('io');
    if (io) {
      io.emit('new-poll', poll);
    }

    res.status(201).json({
      message: 'Poll created successfully',
      poll
    });

  } catch (error) {
    console.error('Create poll error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/polls
// @desc    Get all public polls
// @access  Public
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      search,
      sort = 'newest'
    } = req.query;

    const query = { isActive: true, isPrivate: false };

    // Add category filter
    if (category && category !== 'all') {
      query.category = category;
    }

    // Add search filter
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Add private polls for authenticated users
    if (req.user) {
      query.$or = [
        { isPrivate: false },
        { creator: req.user.id },
        { creator: { $in: req.user.friends } }
      ];
    }

    // Sort options
    let sortOption = {};
    switch (sort) {
      case 'popular':
        sortOption = { totalVotes: -1 };
        break;
      case 'oldest':
        sortOption = { createdAt: 1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    const polls = await Poll.find(query)
      .populate('creator', 'username avatar')
      .sort(sortOption)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Poll.countDocuments(query);

    res.json({
      polls,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });

  } catch (error) {
    console.error('Get polls error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/polls/:id
// @desc    Get a specific poll
// @access  Public
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id)
      .populate('creator', 'username avatar');

    if (!poll) {
      return res.status(404).json({ message: 'Poll not found' });
    }

    // Check if user can access private poll
    if (poll.isPrivate) {
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      if (poll.creator.toString() !== req.user.id && 
          !req.user.friends.includes(poll.creator)) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    // Check if poll is expired
    if (poll.expiresAt && new Date() > poll.expiresAt) {
      poll.isActive = false;
    }

    // Get user's previous vote if authenticated
    let userVote = null;
    if (req.user) {
      userVote = await Vote.findOne({
        poll: poll._id,
        voter: req.user.id
      });
    }

    res.json({
      poll,
      userVote: userVote ? userVote.optionIndex : null
    });

  } catch (error) {
    console.error('Get poll error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/polls/:id
// @desc    Update a poll
// @access  Private (creator only)
router.put('/:id', auth, [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be between 1 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must be less than 1000 characters'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const poll = await Poll.findById(req.params.id);
    if (!poll) {
      return res.status(404).json({ message: 'Poll not found' });
    }

    // Check if user is the creator
    if (poll.creator.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { title, description, isActive } = req.body;
    const updateFields = {};

    if (title !== undefined) updateFields.title = title;
    if (description !== undefined) updateFields.description = description;
    if (isActive !== undefined) updateFields.isActive = isActive;

    const updatedPoll = await Poll.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true, runValidators: true }
    ).populate('creator', 'username avatar');

    res.json({
      message: 'Poll updated successfully',
      poll: updatedPoll
    });

  } catch (error) {
    console.error('Update poll error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/polls/:id
// @desc    Delete a poll
// @access  Private (creator only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) {
      return res.status(404).json({ message: 'Poll not found' });
    }

    // Check if user is the creator
    if (poll.creator.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Delete associated votes
    await Vote.deleteMany({ poll: poll._id });

    // Delete the poll
    await Poll.findByIdAndDelete(req.params.id);

    res.json({ message: 'Poll deleted successfully' });

  } catch (error) {
    console.error('Delete poll error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/polls/user/:userId
// @desc    Get polls created by a specific user
// @access  Public
router.get('/user/:userId', optionalAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const userId = req.params.userId;

    const query = { creator: userId };

    // If not the user themselves, only show public polls
    if (!req.user || req.user.id !== userId) {
      query.isPrivate = false;
    }

    const polls = await Poll.find(query)
      .populate('creator', 'username avatar')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Poll.countDocuments(query);

    res.json({
      polls,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });

  } catch (error) {
    console.error('Get user polls error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/polls/analytics/:id
// @desc    Get poll analytics
// @access  Private (creator only)
router.get('/analytics/:id', auth, async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) {
      return res.status(404).json({ message: 'Poll not found' });
    }

    // Check if user is the creator
    if (poll.creator.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Get vote analytics
    const voteAnalytics = await Vote.aggregate([
      { $match: { poll: poll._id } },
      {
        $group: {
          _id: '$optionIndex',
          count: { $sum: 1 },
          voters: { $addToSet: '$voter' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Get time-based analytics
    const timeAnalytics = await Vote.aggregate([
      { $match: { poll: poll._id } },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$votedAt" }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Get unique voters count
    const uniqueVoters = await Vote.distinct('voter', { poll: poll._id });

    res.json({
      poll,
      analytics: {
        voteAnalytics,
        timeAnalytics,
        uniqueVoters: uniqueVoters.length,
        totalVotes: poll.totalVotes
      }
    });

  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to get default colors for options
function getDefaultColor(index) {
  const colors = [
    '#3B82F6', '#EF4444', '#10B981', '#F59E0B',
    '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'
  ];
  return colors[index % colors.length];
}

module.exports = router;
