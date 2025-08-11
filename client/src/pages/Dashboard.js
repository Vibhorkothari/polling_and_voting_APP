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
    try {
      const response = await axios.get(`/api/polls/user/${user.id}`);
      setPolls(response.data.polls);
    } catch (error) {
      console.error('Error fetching polls:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchUserPolls();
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
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <Link
          to="/create"
          className="btn btn-primary flex items-center space-x-2"
        >
          <FaPlus />
          <span>Create Poll</span>
        </Link>
      </div>

      {polls.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📊</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            No polls yet
          </h3>
          <p className="text-gray-500 mb-6">
            Create your first poll to get started!
          </p>
          <Link to="/create" className="btn btn-primary">
            Create Your First Poll
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {polls.map(poll => (
            <div key={poll._id} className="card">
              <h3 className="text-lg font-semibold mb-2">{poll.title}</h3>
              <p className="text-gray-600 text-sm mb-4">
                {poll.description?.substring(0, 100)}...
              </p>
              
              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <span>{poll.totalVotes} votes</span>
                <span className={`px-2 py-1 rounded-full text-xs ${
                  poll.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {poll.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="flex space-x-2">
                <Link
                  to={`/poll/${poll._id}`}
                  className="flex-1 btn btn-secondary text-center"
                >
                  <FaEye className="inline mr-1" />
                  View
                </Link>
                <Link
                  to={`/analytics/${poll._id}`}
                  className="btn btn-secondary"
                >
                  <FaChartBar />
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
