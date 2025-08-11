const express = require('express');
const { body, validationResult } = require('express-validator');
const Poll = require('../models/Poll');
const Vote = require('../models/Vote');
const { auth, optionalAuth } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// Helper function to get client IP
const getClientIP = (req) => {
  return req.headers['x-forwarded-for'] || 
         req.connection.remoteAddress || 
         req.socket.remoteAddress ||
         (req.connection.socket ? req.connection.socket.remoteAddress : null) ||
         req.ip;
};

// Helper function to get or create session ID
const getSessionId = (req) => {
  if (!req.session) {
    req.session = {};
  }
  
  if (!req.session.id) {
    req.session.id = uuidv4();
  }
  
  return req.session.id;
};

// @route   POST /api/votes
// @desc    Cast a vote
// @access  Public (with optional auth)
router.post('/', optionalAuth, [
  body('pollId')
    .isMongoId()
    .withMessage('Invalid poll ID'),
  body('optionIndex')
    .isInt({ min: 0 })
    .withMessage('Invalid option index')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { pollId, optionIndex } = req.body;
    const ipAddress = getClientIP(req);
    const sessionId = getSessionId(req);

    // Get the poll
    const poll = await Poll.findById(pollId);
    if (!poll) {
      return res.status(404).json({ message: 'Poll not found' });
    }

    // Check if poll is active
    if (!poll.isActive) {
      return res.status(400).json({ message: 'Poll is not active' });
    }

    // Check if poll is expired
    if (poll.expiresAt && new Date() > poll.expiresAt) {
      poll.isActive = false;
      await poll.save();
      return res.status(400).json({ message: 'Poll has expired' });
    }

    // Check if poll requires authentication
    if (poll.settings.requireAuth && !req.user) {
      return res.status(401).json({ message: 'Authentication required for this poll' });
    }

    // Check if option index is valid
    if (optionIndex >= poll.options.length) {
      return res.status(400).json({ message: 'Invalid option index' });
    }

    // Check if user has already voted (if authenticated)
    if (req.user) {
      const existingVote = await Vote.findOne({
        poll: pollId,
        voter: req.user.id
      });

      if (existingVote && !poll.allowMultipleVotes) {
        return res.status(400).json({ message: 'You have already voted on this poll' });
      }
    }

    // Check IP and session limits
    const voteQuery = { poll: pollId };
    
    if (poll.settings.ipLimit) {
      voteQuery.ipAddress = ipAddress;
    }
    
    if (poll.settings.sessionLimit) {
      voteQuery.sessionId = sessionId;
    }

    const existingVote = await Vote.findOne(voteQuery);
    if (existingVote && !poll.allowMultipleVotes) {
      return res.status(400).json({ message: 'You have already voted on this poll' });
    }

    // Create the vote
    const vote = new Vote({
      poll: pollId,
      voter: req.user ? req.user.id : null,
      optionIndex,
      ipAddress,
      sessionId,
      userAgent: req.headers['user-agent']
    });

    await vote.save();

    // Update poll vote count
    poll.options[optionIndex].votes += 1;
    poll.totalVotes += 1;
    await poll.save();

    // Emit real-time update via Socket.io
    const io = req.app.get('io');
    if (io) {
      const results = poll.getResults();
      io.to(`poll-${pollId}`).emit('vote-update', {
        pollId,
        results,
        totalVotes: poll.totalVotes,
        newVote: {
          optionIndex,
          voter: req.user ? req.user.username : 'Anonymous'
        }
      });
    }

    res.json({
      message: 'Vote cast successfully',
      vote: {
        id: vote._id,
        optionIndex: vote.optionIndex,
        votedAt: vote.votedAt
      },
      poll: {
        id: poll._id,
        results: poll.getResults(),
        totalVotes: poll.totalVotes
      }
    });

  } catch (error) {
    console.error('Cast vote error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/votes/poll/:pollId
// @desc    Get votes for a specific poll
// @access  Public
router.get('/poll/:pollId', optionalAuth, async (req, res) => {
  try {
    const { pollId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const poll = await Poll.findById(pollId);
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

    // Get votes with pagination
    const votes = await Vote.find({ poll: pollId })
      .populate('voter', 'username avatar')
      .sort({ votedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Vote.countDocuments({ poll: pollId });

    res.json({
      votes,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });

  } catch (error) {
    console.error('Get votes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/votes/user
// @desc    Get user's voting history
// @access  Private
router.get('/user', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const votes = await Vote.find({ voter: req.user.id })
      .populate({
        path: 'poll',
        select: 'title description options totalVotes isActive expiresAt',
        populate: {
          path: 'creator',
          select: 'username avatar'
        }
      })
      .sort({ votedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Vote.countDocuments({ voter: req.user.id });

    res.json({
      votes,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });

  } catch (error) {
    console.error('Get user votes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/votes/:voteId
// @desc    Delete a vote (only by the voter or poll creator)
// @access  Private
router.delete('/:voteId', auth, async (req, res) => {
  try {
    const vote = await Vote.findById(req.params.voteId)
      .populate('poll');

    if (!vote) {
      return res.status(404).json({ message: 'Vote not found' });
    }

    // Check if user is the voter or poll creator
    const isVoter = vote.voter && vote.voter.toString() === req.user.id;
    const isCreator = vote.poll.creator && vote.poll.creator.toString() === req.user.id;

    if (!isVoter && !isCreator) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Update poll vote count
    const poll = vote.poll;
    poll.options[vote.optionIndex].votes -= 1;
    poll.totalVotes -= 1;
    await poll.save();

    // Delete the vote
    await Vote.findByIdAndDelete(req.params.voteId);

    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      const results = poll.getResults();
      io.to(`poll-${poll._id}`).emit('vote-update', {
        pollId: poll._id,
        results,
        totalVotes: poll.totalVotes,
        removedVote: {
          optionIndex: vote.optionIndex,
          voter: req.user.username
        }
      });
    }

    res.json({ message: 'Vote deleted successfully' });

  } catch (error) {
    console.error('Delete vote error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/votes/analytics/:pollId
// @desc    Get voting analytics for a poll
// @access  Private (poll creator only)
router.get('/analytics/:pollId', auth, async (req, res) => {
  try {
    const { pollId } = req.params;

    const poll = await Poll.findById(pollId);
    if (!poll) {
      return res.status(404).json({ message: 'Poll not found' });
    }

    // Check if user is the creator
    if (poll.creator.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Get detailed analytics
    const analytics = await Vote.aggregate([
      { $match: { poll: poll._id } },
      {
        $facet: {
          byOption: [
            {
              $group: {
                _id: '$optionIndex',
                count: { $sum: 1 },
                voters: { $addToSet: '$voter' }
              }
            },
            { $sort: { _id: 1 } }
          ],
          byTime: [
            {
              $group: {
                _id: {
                  $dateToString: { format: "%Y-%m-%d", date: "$votedAt" }
                },
                count: { $sum: 1 }
              }
            },
            { $sort: { _id: 1 } }
          ],
          byHour: [
            {
              $group: {
                _id: {
                  $dateToString: { format: "%H", date: "$votedAt" }
                },
                count: { $sum: 1 }
              }
            },
            { $sort: { _id: 1 } }
          ],
          uniqueVoters: [
            { $group: { _id: null, count: { $addToSet: '$voter' } } },
            { $project: { count: { $size: '$count' } } }
          ]
        }
      }
    ]);

    res.json({
      poll,
      analytics: {
        byOption: analytics[0].byOption,
        byTime: analytics[0].byTime,
        byHour: analytics[0].byHour,
        uniqueVoters: analytics[0].uniqueVoters[0]?.count || 0,
        totalVotes: poll.totalVotes
      }
    });

  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

