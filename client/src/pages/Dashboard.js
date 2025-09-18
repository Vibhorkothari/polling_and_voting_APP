import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { FaPlus, FaChartBar, FaEye } from 'react-icons/fa';
import LoadingSpinner from '../components/LoadingSpinner';

const Dashboard = () => {
  const { user } = useAuth();
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUserPolls = useCallback(async () => {
    if (!user || !user._id) {
      setLoading(false);
      return;
    }
    
    try {
      const response = await axios.get(`/api/polls/user/${user._id}`);
      setPolls(response.data.polls);
    } catch (error) {
      console.error('Error fetching polls:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user && user._id) {
      fetchUserPolls();
    } else {
      setLoading(false);
    }
  }, [user, fetchUserPolls]);

  if (!user) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          Please log in to view your dashboard
        </h2>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto pt-20">
      <div className="flex items-center justify-between mb-8 animate-fade-in-up">
        <h1 className="text-4xl font-bold text-gradient-primary">Dashboard</h1>
        <Link
          to="/create"
          className="btn btn-primary btn-lg flex items-center space-x-2 group hover-glow"
        >
          <FaPlus className="group-hover:scale-110 transition-transform duration-200" />
          <span>Create Poll</span>
        </Link>
      </div>

      {polls.length === 0 ? (
        <div className="text-center py-16 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
          <div className="text-8xl mb-6 animate-float">📊</div>
          <h3 className="text-2xl font-semibold text-slate-700 mb-4">
            No polls yet
          </h3>
          <p className="text-slate-500 mb-8 text-lg">
            Create your first poll to get started!
          </p>
          <Link to="/create" className="btn btn-primary btn-lg hover-glow">
            Create Your First Poll
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {polls.map((poll, index) => (
            <div 
              key={poll._id} 
              className="card card-hover group animate-fade-in-up"
              style={{animationDelay: `${index * 0.1}s`}}
            >
              <h3 className="text-lg font-semibold mb-3 group-hover:text-primary-700 transition-colors duration-200">{poll.title}</h3>
              <p className="text-slate-600 text-sm mb-4 line-clamp-2">
                {poll.description?.substring(0, 100)}...
              </p>
              
              <div className="flex items-center justify-between text-sm text-slate-500 mb-4">
                <span className="font-medium">{poll.totalVotes} votes</span>
                <span className={`badge ${poll.isActive ? 'badge-success' : 'badge-error'}`}>
                  {poll.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="flex space-x-3">
                <Link
                  to={`/poll/${poll._id}`}
                  className="flex-1 btn btn-secondary text-center group"
                >
                  <FaEye className="inline mr-1 group-hover:scale-110 transition-transform duration-200" />
                  <span>View</span>
                </Link>
                <Link
                  to={`/analytics/${poll._id}`}
                  className="btn btn-secondary group"
                >
                  <FaChartBar className="group-hover:scale-110 transition-transform duration-200" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
