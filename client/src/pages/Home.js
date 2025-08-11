import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useSocket } from '../contexts/SocketContext';
import { useAuth } from '../contexts/AuthContext';
import { 
  FaSearch, 
  FaFilter, 
  FaClock
} from 'react-icons/fa';
import PollCard from '../components/PollCard';
import LoadingSpinner from '../components/LoadingSpinner';

const Home = () => {
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const { socket } = useSocket();
  const { user } = useAuth();

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'general', label: 'General' },
    { value: 'politics', label: 'Politics' },
    { value: 'entertainment', label: 'Entertainment' },
    { value: 'sports', label: 'Sports' },
    { value: 'technology', label: 'Technology' },
    { value: 'other', label: 'Other' }
  ];

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'popular', label: 'Most Popular' }
  ];

  const fetchPolls = useCallback(async (pageNum = 1, reset = false) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pageNum,
        limit: 10,
        sort: sortBy
      });

      if (searchTerm) params.append('search', searchTerm);
      if (category !== 'all') params.append('category', category);

      const response = await axios.get(`/api/polls?${params}`);
      const { polls: newPolls, totalPages } = response.data;

      if (reset) {
        setPolls(newPolls);
      } else {
        setPolls(prev => [...prev, ...newPolls]);
      }

      setHasMore(pageNum < totalPages);
      setPage(pageNum);
    } catch (error) {
      console.error('Error fetching polls:', error);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, category, sortBy]);

  useEffect(() => {
    fetchPolls(1, true);
  }, [searchTerm, category, sortBy, fetchPolls]);

  // Real-time updates
  useEffect(() => {
    if (socket) {
      socket.on('new-poll', (newPoll) => {
        setPolls(prev => [newPoll, ...prev]);
      });

      socket.on('vote-update', (data) => {
        setPolls(prev => prev.map(poll => 
          poll._id === data.pollId 
            ? { ...poll, options: data.results, totalVotes: data.totalVotes }
            : poll
        ));
      });

      return () => {
        socket.off('new-poll');
        socket.off('vote-update');
      };
    }
  }, [socket]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPolls(1, true);
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      fetchPolls(page + 1);
    }
  };

  const handleFilterChange = (type, value) => {
    if (type === 'category') {
      setCategory(value);
    } else if (type === 'sort') {
      setSortBy(value);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-6xl font-bold text-gradient mb-4">
          Welcome to PublicBooth
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Create polls, vote instantly, and see results in real-time. 
          Join the conversation and make your voice heard!
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link 
            to="/create" 
            className="btn btn-primary text-lg px-8 py-3"
          >
            Create Your First Poll
          </Link>
          {!user && (
            <Link 
              to="/register" 
              className="btn btn-secondary text-lg px-8 py-3"
            >
              Join the Community
            </Link>
          )}
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card mb-8">
        <form onSubmit={handleSearch} className="mb-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search polls..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10"
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Search
            </button>
          </div>
        </form>

        <div className="flex flex-wrap gap-4">
          <div className="flex items-center space-x-2">
            <FaFilter className="text-gray-400" />
            <select
              value={category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className="input w-auto"
            >
              {categories.map(cat => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <FaClock className="text-gray-400" />
            <select
              value={sortBy}
              onChange={(e) => handleFilterChange('sort', e.target.value)}
              className="input w-auto"
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Polls Grid */}
      {loading && page === 1 ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner />
        </div>
      ) : polls.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📊</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            No polls found
          </h3>
          <p className="text-gray-500 mb-6">
            {searchTerm || category !== 'all' 
              ? 'Try adjusting your search or filters'
              : 'Be the first to create a poll!'
            }
          </p>
          <Link to="/create" className="btn btn-primary">
            Create a Poll
          </Link>
        </div>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {polls.map(poll => (
              <PollCard key={poll._id} poll={poll} />
            ))}
          </div>

          {/* Load More Button */}
          {hasMore && (
            <div className="text-center mt-8">
              <button
                onClick={handleLoadMore}
                disabled={loading}
                className="btn btn-secondary"
              >
                {loading ? 'Loading...' : 'Load More Polls'}
              </button>
            </div>
          )}
        </>
      )}

      {/* Stats Section */}
      <div className="mt-16 grid md:grid-cols-3 gap-6">
        <div className="card text-center">
          <div className="text-3xl font-bold text-primary-600 mb-2">
            {polls.length}+
          </div>
          <div className="text-gray-600">Active Polls</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-green-600 mb-2">
            Real-time
          </div>
          <div className="text-gray-600">Live Updates</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-purple-600 mb-2">
            Free
          </div>
          <div className="text-gray-600">No Registration Required</div>
        </div>
      </div>
    </div>
  );
};

export default Home;
