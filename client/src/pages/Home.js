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
    <div className="max-w-6xl mx-auto pt-20">
      {/* Hero Section */}
      <div className="text-center mb-16 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-100/50 via-purple-100/50 to-accent-100/50 rounded-3xl blur-3xl -z-10"></div>
        <div className="relative">
          <h1 className="text-5xl md:text-7xl font-bold text-gradient mb-6 animate-fade-in-up">
            Welcome to TrustBallot
          </h1>
          <p className="text-xl md:text-2xl text-slate-600 mb-10 max-w-3xl mx-auto leading-relaxed animate-fade-in-up" style={{animationDelay: '0.2s'}}>
            Create polls, vote instantly, and see results in real-time. 
            Join the conversation and make your voice heard!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up" style={{animationDelay: '0.4s'}}>
            <Link 
              to="/create" 
              className="btn btn-primary btn-xl hover-glow group"
            >
              <span className="group-hover:scale-105 transition-transform duration-200">Create Your First Poll</span>
            </Link>
            {!user && (
              <Link 
                to="/register" 
                className="btn btn-secondary btn-xl group"
              >
                <span className="group-hover:scale-105 transition-transform duration-200">Join the Community</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card card-hover mb-8 animate-fade-in-up" style={{animationDelay: '0.6s'}}>
        <form onSubmit={handleSearch} className="mb-6">
          <div className="flex gap-4">
            <div className="flex-1 input-group">
              <FaSearch className="input-icon" />
              <input
                type="text"
                placeholder="Search polls..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input input-with-icon"
              />
            </div>
            <button type="submit" className="btn btn-primary group">
              <span className="group-hover:scale-105 transition-transform duration-200">Search</span>
            </button>
          </div>
        </form>

        <div className="flex flex-wrap gap-4">
          <div className="flex items-center space-x-3">
            <FaFilter className="text-slate-400" />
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

          <div className="flex items-center space-x-3">
            <FaClock className="text-slate-400" />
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
        <div className="flex justify-center py-16">
          <div className="spinner w-8 h-8"></div>
        </div>
      ) : polls.length === 0 ? (
        <div className="text-center py-16 animate-fade-in-up">
          <div className="text-8xl mb-6 animate-float">📊</div>
          <h3 className="text-2xl font-semibold text-slate-700 mb-4">
            No polls found
          </h3>
          <p className="text-slate-500 mb-8 text-lg">
            {searchTerm || category !== 'all' 
              ? 'Try adjusting your search or filters'
              : 'Be the first to create a poll!'
            }
          </p>
          <Link to="/create" className="btn btn-primary btn-lg hover-glow">
            Create a Poll
          </Link>
        </div>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {polls.map((poll, index) => (
              <div 
                key={poll._id} 
                className="animate-fade-in-up" 
                style={{animationDelay: `${index * 0.1}s`}}
              >
                <PollCard poll={poll} />
              </div>
            ))}
          </div>

          {/* Load More Button */}
          {hasMore && (
            <div className="text-center mt-12 animate-fade-in-up">
              <button
                onClick={handleLoadMore}
                disabled={loading}
                className="btn btn-secondary btn-lg group"
              >
                {loading ? (
                  <div className="flex items-center space-x-2">
                    <div className="spinner w-4 h-4"></div>
                    <span>Loading...</span>
                  </div>
                ) : (
                  <span className="group-hover:scale-105 transition-transform duration-200">Load More Polls</span>
                )}
              </button>
            </div>
          )}
        </>
      )}

      {/* Stats Section */}
      <div className="mt-20 grid md:grid-cols-3 gap-6">
        <div className="card card-hover text-center group animate-fade-in-up" style={{animationDelay: '0.8s'}}>
          <div className="text-4xl font-bold text-gradient-primary mb-3 group-hover:scale-110 transition-transform duration-300">
            {polls.length}+
          </div>
          <div className="text-slate-600 font-medium">Active Polls</div>
        </div>
        <div className="card card-hover text-center group animate-fade-in-up" style={{animationDelay: '1s'}}>
          <div className="text-4xl font-bold text-gradient-accent mb-3 group-hover:scale-110 transition-transform duration-300">
            Real-time
          </div>
          <div className="text-slate-600 font-medium">Live Updates</div>
        </div>
        <div className="card card-hover text-center group animate-fade-in-up" style={{animationDelay: '1.2s'}}>
          <div className="text-4xl font-bold text-gradient mb-3 group-hover:scale-110 transition-transform duration-300">
            Free
          </div>
          <div className="text-slate-600 font-medium">No Registration Required</div>
        </div>
      </div>
    </div>
  );
};

export default Home;
