import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { FaArrowLeft, FaChartBar, FaUsers, FaVoteYea } from 'react-icons/fa';
import LoadingSpinner from '../components/LoadingSpinner';

const Analytics = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = useCallback(async () => {
    try {
      const response = await axios.get(`/api/polls/analytics/${id}`);
      setAnalytics(response.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAnalytics();
  }, [id, fetchAnalytics]);

  if (!user) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          Please log in to view analytics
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

  if (!analytics) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          Analytics not found
        </h2>
      </div>
    );
  }

  const { poll, analytics: data } = analytics;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center space-x-4 mb-8">
        <button
          onClick={() => navigate(-1)}
          className="btn btn-secondary flex items-center space-x-2"
        >
          <FaArrowLeft />
          <span>Back</span>
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Poll Analytics</h1>
      </div>

      <div className="card mb-8">
        <h2 className="text-2xl font-semibold mb-4">{poll.title}</h2>
        <p className="text-gray-600 mb-6">{poll.description}</p>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <FaVoteYea className="text-3xl text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-blue-600">{data.totalVotes}</div>
            <div className="text-gray-600">Total Votes</div>
          </div>
          
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <FaUsers className="text-3xl text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-green-600">{data.uniqueVoters}</div>
            <div className="text-gray-600">Unique Voters</div>
          </div>
          
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <FaChartBar className="text-3xl text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-purple-600">{poll.options.length}</div>
            <div className="text-gray-600">Options</div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Vote Distribution */}
        <div className="card">
          <h3 className="text-xl font-semibold mb-4">Vote Distribution</h3>
          <div className="space-y-4">
            {data.byOption.map((option, index) => {
              const pollOption = poll.options[option._id];
              const percentage = data.totalVotes > 0 ? Math.round((option.count / data.totalVotes) * 100) : 0;
              
              return (
                <div key={option._id}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium">{pollOption?.text || `Option ${option._id + 1}`}</span>
                    <span className="text-gray-600">{option.count} votes ({percentage}%)</span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: pollOption?.color || '#3B82F6'
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Time-based Analytics */}
        <div className="card">
          <h3 className="text-xl font-semibold mb-4">Voting Timeline</h3>
          <div className="space-y-3">
            {data.byTime.map((day, index) => (
              <div key={day._id} className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{day._id}</span>
                <span className="font-medium">{day.count} votes</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
