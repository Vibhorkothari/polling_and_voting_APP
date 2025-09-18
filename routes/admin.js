const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Poll = require('../models/Poll');
const Vote = require('../models/Vote');
const { adminAuth, superAdminAuth } = require('../middleware/adminAuth');

// Apply admin authentication to all routes
router.use(adminAuth);

// ==================== ADMIN DASHBOARD STATS ====================
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const totalPolls = await Poll.countDocuments();
    const activePolls = await Poll.countDocuments({ isActive: true });
    const totalVotes = await Vote.countDocuments();
    
    // Recent activity
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('username email role createdAt isActive');
    
    const recentPolls = await Poll.find()
      .populate('creator', 'username')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title category isActive createdAt votes');

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          activeUsers,
          totalPolls,
          activePolls,
          totalVotes
        },
        recentUsers,
        recentPolls
      }
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch admin statistics' 
    });
  }
});

// ==================== USER MANAGEMENT ====================
router.get('/users', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const search = req.query.search || '';
    const role = req.query.role || '';
    const isActive = req.query.isActive;
    
    // Build filter
    const filter = {};
    if (search) {
      filter.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(filter);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total,
          limit
        }
      }
    });
  } catch (error) {
    console.error('Admin users error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch users' 
    });
  }
});

// Update user role or status (Super admin only)
router.put('/users/:id', superAdminAuth, async (req, res) => {
  try {
    const { role, isActive } = req.body;
    const userId = req.params.id;

    // Prevent self-modification
    if (userId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot modify your own account'
      });
    }

    const updateData = {};
    if (role !== undefined) updateData.role = role;
    if (isActive !== undefined) updateData.isActive = isActive;

    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      data: user
    });
  } catch (error) {
    console.error('Admin update user error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update user' 
    });
  }
});

// Delete user (Super admin only)
router.delete('/users/:id', superAdminAuth, async (req, res) => {
  try {
    const userId = req.params.id;

    // Prevent self-deletion
    if (userId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }

    const user = await User.findByIdAndDelete(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Delete user's polls and votes
    await Poll.deleteMany({ creator: userId });
    await Vote.deleteMany({ user: userId });

    res.json({
      success: true,
      message: 'User and associated data deleted successfully'
    });
  } catch (error) {
    console.error('Admin delete user error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete user' 
    });
  }
});

// ==================== POLL MANAGEMENT ====================
router.get('/polls', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const search = req.query.search || '';
    const category = req.query.category || '';
    const isActive = req.query.isActive;
    
    // Build filter
    const filter = {};
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (category) filter.category = category;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const polls = await Poll.find(filter)
      .populate('creator', 'username email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Poll.countDocuments(filter);

    res.json({
      success: true,
      data: {
        polls,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total,
          limit
        }
      }
    });
  } catch (error) {
    console.error('Admin polls error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch polls' 
    });
  }
});

// Update poll status
router.put('/polls/:id', async (req, res) => {
  try {
    const { isActive } = req.body;
    const pollId = req.params.id;

    const poll = await Poll.findByIdAndUpdate(
      pollId,
      { isActive },
      { new: true }
    ).populate('creator', 'username email');

    if (!poll) {
      return res.status(404).json({
        success: false,
        message: 'Poll not found'
      });
    }

    res.json({
      success: true,
      message: 'Poll updated successfully',
      data: poll
    });
  } catch (error) {
    console.error('Admin update poll error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update poll' 
    });
  }
});

// Delete poll
router.delete('/polls/:id', async (req, res) => {
  try {
    const pollId = req.params.id;

    const poll = await Poll.findByIdAndDelete(pollId);
    
    if (!poll) {
      return res.status(404).json({
        success: false,
        message: 'Poll not found'
      });
    }

    // Delete associated votes
    await Vote.deleteMany({ poll: pollId });

    res.json({
      success: true,
      message: 'Poll and associated votes deleted successfully'
    });
  } catch (error) {
    console.error('Admin delete poll error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete poll' 
    });
  }
});

// ==================== SYSTEM MANAGEMENT ====================
router.get('/system-info', async (req, res) => {
  try {
    const systemInfo = {
      nodeVersion: process.version,
      platform: process.platform,
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      environment: process.env.NODE_ENV || 'development'
    };

    res.json({
      success: true,
      data: systemInfo
    });
  } catch (error) {
    console.error('Admin system info error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch system information' 
    });
  }
});

module.exports = router;
