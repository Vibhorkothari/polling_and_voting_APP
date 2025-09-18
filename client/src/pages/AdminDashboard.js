import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  FaUsers, 
  FaPoll, 
  FaVoteYea, 
  FaChartLine,
  FaUserShield,
  FaTrash,
  FaEdit,
  FaToggleOn,
  FaToggleOff,
  FaSearch,
  FaFilter,
  FaCog,
  FaEye,
  FaExclamationTriangle
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [polls, setPolls] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterActive, setFilterActive] = useState('');

  // Check admin access
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    if (!['admin', 'superadmin'].includes(user.role)) {
      toast.error('Access denied. Admin privileges required.');
      navigate('/');
      return;
    }
  }, [user, navigate]);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/admin/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
      toast.error('Failed to fetch statistics');
    }
  };

  const fetchUsers = async (page = 1, search = '', role = '', isActive = '') => {
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(search && { search }),
        ...(role && { role }),
        ...(isActive && { isActive })
      });

      const response = await axios.get(`/api/admin/users?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(response.data.data);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users');
    }
  };

  const fetchPolls = async (page = 1, search = '', category = '', isActive = '') => {
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(search && { search }),
        ...(category && { category }),
        ...(isActive && { isActive })
      });

      const response = await axios.get(`/api/admin/polls?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPolls(response.data.data);
    } catch (error) {
      console.error('Error fetching polls:', error);
      toast.error('Failed to fetch polls');
    }
  };

  useEffect(() => {
    if (user && ['admin', 'superadmin'].includes(user.role)) {
      fetchStats();
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers(currentPage, searchTerm, filterRole, filterActive);
    } else if (activeTab === 'polls') {
      fetchPolls(currentPage, searchTerm, filterRole, filterActive);
    }
  }, [activeTab, currentPage, searchTerm, filterRole, filterActive]);

  const handleUserAction = async (userId, action, data) => {
    try {
      const token = localStorage.getItem('token');
      
      if (action === 'delete') {
        if (!window.confirm('Are you sure you want to delete this user and all their data?')) {
          return;
        }
        await axios.delete(`/api/admin/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('User deleted successfully');
      } else {
        await axios.put(`/api/admin/users/${userId}`, data, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('User updated successfully');
      }
      
      fetchUsers(currentPage, searchTerm, filterRole, filterActive);
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error(error.response?.data?.message || 'Failed to update user');
    }
  };

  const handlePollAction = async (pollId, action, data) => {
    try {
      const token = localStorage.getItem('token');
      
      if (action === 'delete') {
        if (!window.confirm('Are you sure you want to delete this poll and all its votes?')) {
          return;
        }
        await axios.delete(`/api/admin/polls/${pollId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Poll deleted successfully');
      } else {
        await axios.put(`/api/admin/polls/${pollId}`, data, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Poll updated successfully');
      }
      
      fetchPolls(currentPage, searchTerm, filterRole, filterActive);
    } catch (error) {
      console.error('Error updating poll:', error);
      toast.error(error.response?.data?.message || 'Failed to update poll');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="spinner w-12 h-12"></div>
      </div>
    );
  }

  if (!user || !['admin', 'superadmin'].includes(user.role)) {
    return (
      <div className="text-center py-12">
        <FaExclamationTriangle className="mx-auto text-6xl text-error-500 mb-4" />
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Access Denied</h2>
        <p className="text-slate-600">You don't have permission to access this page.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pt-20">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gradient-primary mb-2">
          Admin Dashboard
        </h1>
        <p className="text-slate-600">Manage users, polls, and system settings</p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 mb-8 bg-slate-100 p-1 rounded-lg">
        {[
          { id: 'overview', label: 'Overview', icon: FaChartLine },
          { id: 'users', label: 'Users', icon: FaUsers },
          { id: 'polls', label: 'Polls', icon: FaPoll }
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all duration-200 ${
              activeTab === id
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            <Icon />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && stats && (
        <div className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {[
              { label: 'Total Users', value: stats.stats.totalUsers, icon: FaUsers, color: 'primary' },
              { label: 'Active Users', value: stats.stats.activeUsers, icon: FaUserShield, color: 'success' },
              { label: 'Total Polls', value: stats.stats.totalPolls, icon: FaPoll, color: 'secondary' },
              { label: 'Active Polls', value: stats.stats.activePolls, icon: FaVoteYea, color: 'accent' },
              { label: 'Total Votes', value: stats.stats.totalVotes, icon: FaChartLine, color: 'warning' }
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="card card-hover animate-fade-in-up">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 mb-1">{label}</p>
                    <p className="text-3xl font-bold text-slate-800">{value}</p>
                  </div>
                  <div className={`w-12 h-12 bg-${color}-100 rounded-lg flex items-center justify-center`}>
                    <Icon className={`text-${color}-600 text-xl`} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Users */}
            <div className="card">
              <h3 className="text-xl font-bold text-slate-800 mb-4">Recent Users</h3>
              <div className="space-y-3">
                {stats.recentUsers.map((user, index) => (
                  <div key={user._id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        user.role === 'admin' ? 'bg-primary-100 text-primary-600' :
                        user.role === 'superadmin' ? 'bg-warning-100 text-warning-600' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{user.username}</p>
                        <p className="text-sm text-slate-600">{user.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`badge ${
                        user.role === 'admin' ? 'badge-primary' :
                        user.role === 'superadmin' ? 'badge-warning' :
                        'badge-secondary'
                      }`}>
                        {user.role}
                      </span>
                      <p className="text-xs text-slate-500 mt-1">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Polls */}
            <div className="card">
              <h3 className="text-xl font-bold text-slate-800 mb-4">Recent Polls</h3>
              <div className="space-y-3">
                {stats.recentPolls.map((poll, index) => (
                  <div key={poll._id} className="p-3 bg-slate-50 rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-slate-800 mb-1">{poll.title}</h4>
                        <p className="text-sm text-slate-600 mb-2">
                          by {poll.creator?.username || 'Anonymous'}
                        </p>
                        <div className="flex items-center space-x-2">
                          <span className="badge badge-secondary">{poll.category}</span>
                          <span className={`badge ${poll.isActive ? 'badge-success' : 'badge-error'}`}>
                            {poll.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => navigate(`/poll/${poll._id}`)}
                        className="btn btn-ghost btn-sm"
                      >
                        <FaEye />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          {/* Search and Filters */}
          <div className="card">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="input-group">
                  <FaSearch className="input-icon" />
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input"
                  />
                </div>
              </div>
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="input"
              >
                <option value="">All Roles</option>
                <option value="user">User</option>
                <option value="admin">Admin</option>
                <option value="superadmin">Super Admin</option>
              </select>
              <select
                value={filterActive}
                onChange={(e) => setFilterActive(e.target.value)}
                className="input"
              >
                <option value="">All Status</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
          </div>

          {/* Users Table */}
          <div className="card">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 font-medium text-slate-700">User</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Role</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Joined</th>
                    <th className="text-right py-3 px-4 font-medium text-slate-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.users?.map((user) => (
                    <tr key={user._id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center">
                            {user.username.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-slate-800">{user.username}</p>
                            <p className="text-sm text-slate-600">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`badge ${
                          user.role === 'superadmin' ? 'badge-warning' :
                          user.role === 'admin' ? 'badge-primary' :
                          'badge-secondary'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`badge ${user.isActive ? 'badge-success' : 'badge-error'}`}>
                          {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-600">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end space-x-2">
                          {user._id !== user._id && user.role === 'superadmin' && (
                            <>
                              <button
                                onClick={() => handleUserAction(user._id, 'toggle', { 
                                  isActive: !user.isActive 
                                })}
                                className="btn btn-ghost btn-sm"
                                title={user.isActive ? 'Deactivate' : 'Activate'}
                              >
                                {user.isActive ? <FaToggleOn /> : <FaToggleOff />}
                              </button>
                              {user.role === 'superadmin' && (
                                <button
                                  onClick={() => handleUserAction(user._id, 'role', { 
                                    role: user.role === 'admin' ? 'user' : 'admin' 
                                  })}
                                  className="btn btn-ghost btn-sm"
                                  title="Change Role"
                                >
                                  <FaEdit />
                                </button>
                              )}
                              <button
                                onClick={() => handleUserAction(user._id, 'delete')}
                                className="btn btn-ghost btn-sm text-error-600 hover:bg-error-50"
                                title="Delete User"
                              >
                                <FaTrash />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {users.pagination && users.pagination.pages > 1 && (
              <div className="flex items-center justify-between mt-4 px-4 py-3 border-t border-slate-200">
                <p className="text-sm text-slate-600">
                  Showing {((users.pagination.current - 1) * users.pagination.limit) + 1} to{' '}
                  {Math.min(users.pagination.current * users.pagination.limit, users.pagination.total)} of{' '}
                  {users.pagination.total} users
                </p>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={users.pagination.current === 1}
                    className="btn btn-ghost btn-sm"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(users.pagination.pages, prev + 1))}
                    disabled={users.pagination.current === users.pagination.pages}
                    className="btn btn-ghost btn-sm"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Polls Tab */}
      {activeTab === 'polls' && (
        <div className="space-y-6">
          {/* Search and Filters */}
          <div className="card">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="input-group">
                  <FaSearch className="input-icon" />
                  <input
                    type="text"
                    placeholder="Search polls..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input"
                  />
                </div>
              </div>
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="input"
              >
                <option value="">All Categories</option>
                <option value="General">General</option>
                <option value="Technology">Technology</option>
                <option value="Politics">Politics</option>
                <option value="Sports">Sports</option>
                <option value="Entertainment">Entertainment</option>
              </select>
              <select
                value={filterActive}
                onChange={(e) => setFilterActive(e.target.value)}
                className="input"
              >
                <option value="">All Status</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
          </div>

          {/* Polls Table */}
          <div className="card">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Poll</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Creator</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Category</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Votes</th>
                    <th className="text-right py-3 px-4 font-medium text-slate-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {polls.polls?.map((poll) => (
                    <tr key={poll._id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium text-slate-800">{poll.title}</p>
                          <p className="text-sm text-slate-600">{poll.description}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-slate-800">{poll.creator?.username || 'Anonymous'}</p>
                        <p className="text-sm text-slate-600">{poll.creator?.email}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="badge badge-secondary">{poll.category}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`badge ${poll.isActive ? 'badge-success' : 'badge-error'}`}>
                          {poll.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-slate-800">{poll.votes || 0}</p>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => navigate(`/poll/${poll._id}`)}
                            className="btn btn-ghost btn-sm"
                            title="View Poll"
                          >
                            <FaEye />
                          </button>
                          <button
                            onClick={() => handlePollAction(poll._id, 'toggle', { 
                              isActive: !poll.isActive 
                            })}
                            className="btn btn-ghost btn-sm"
                            title={poll.isActive ? 'Deactivate' : 'Activate'}
                          >
                            {poll.isActive ? <FaToggleOn /> : <FaToggleOff />}
                          </button>
                          <button
                            onClick={() => handlePollAction(poll._id, 'delete')}
                            className="btn btn-ghost btn-sm text-error-600 hover:bg-error-50"
                            title="Delete Poll"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {polls.pagination && polls.pagination.pages > 1 && (
              <div className="flex items-center justify-between mt-4 px-4 py-3 border-t border-slate-200">
                <p className="text-sm text-slate-600">
                  Showing {((polls.pagination.current - 1) * polls.pagination.limit) + 1} to{' '}
                  {Math.min(polls.pagination.current * polls.pagination.limit, polls.pagination.total)} of{' '}
                  {polls.pagination.total} polls
                </p>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={polls.pagination.current === 1}
                    className="btn btn-ghost btn-sm"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(polls.pagination.pages, prev + 1))}
                    disabled={polls.pagination.current === polls.pagination.pages}
                    className="btn btn-ghost btn-sm"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
