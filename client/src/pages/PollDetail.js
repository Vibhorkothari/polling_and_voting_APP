import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import axios from 'axios';
import { useSocket } from '../contexts/SocketContext';
import { useAuth } from '../contexts/AuthContext';
import { 
  FaVoteYea, 
  FaClock, 
  FaLock, 
  FaGlobe,
  FaUser,
  FaTag,
  FaShare,
  FaChartBar,
  FaTrash,
  FaEdit
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const PollDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { socket, joinPoll, leavePoll } = useSocket();
  const { user } = useAuth();
  
  const [poll, setPoll] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [userVote, setUserVote] = useState(null);
  const [showResults, setShowResults] = useState(false);

  const fetchPoll = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/polls/${id}`);
      setPoll(response.data.poll);
      setUserVote(response.data.userVote);
      
      // Show results if user has voted or poll creator
      if (response.data.userVote !== null || 
          (user && response.data.poll.creator?._id === user.id)) {
        setShowResults(true);
      }
    } catch (error) {
      console.error('Error fetching poll:', error);
      toast.error('Failed to load poll');
    } finally {
      setLoading(false);
    }
  }, [id, user]);

  const handleVoteUpdate = useCallback((data) => {
    if (data.pollId === id) {
      setPoll(prev => ({
        ...prev,
        options: data.results,
        totalVotes: data.totalVotes
      }));
      
      // Show notification for new vote
      if (data.newVote) {
        toast.success(`${data.newVote.voter} voted!`);
      }
    }
  }, [id]);

  useEffect(() => {
    fetchPoll();
    
    // Join poll room for real-time updates
    joinPoll(id);
    
    return () => {
      leavePoll(id);
    };
  }, [id, fetchPoll, joinPoll, leavePoll]);

  useEffect(() => {
    if (socket) {
      socket.on('vote-update', handleVoteUpdate);
      
      return () => {
        socket.off('vote-update');
      };
    }
  }, [socket, handleVoteUpdate]);



  const handleVote = async () => {
    if (!selectedOption) {
      toast.error('Please select an option to vote');
      return;
    }

    setVoting(true);
    try {
      await axios.post('/api/votes', {
        pollId: id,
        optionIndex: selectedOption
      });
      
      toast.success('Vote cast successfully!');
      setUserVote(selectedOption);
      setShowResults(true);
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to cast vote';
      toast.error(message);
    } finally {
      setVoting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this poll?')) return;

    try {
      await axios.delete(`/api/polls/${id}`);
      toast.success('Poll deleted successfully');
      navigate('/');
    } catch (error) {
      toast.error('Failed to delete poll');
    }
  };

  const sharePoll = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Poll link copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!poll) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          Poll not found
        </h2>
        <p className="text-gray-600 mb-6">
          The poll you're looking for doesn't exist or has been deleted.
        </p>
        <button
          onClick={() => navigate('/')}
          className="btn btn-primary"
        >
          Go Home
        </button>
      </div>
    );
  }

  const totalVotes = poll.options.reduce((sum, option) => sum + option.votes, 0);
  const isCreator = user && poll.creator?._id === user.id;
  const canVote = poll.isActive && (!poll.expiresAt || new Date() < new Date(poll.expiresAt));

  return (
    <div className="max-w-4xl mx-auto pt-20">
      {/* Header */}
      <div className="card card-hover mb-8 animate-fade-in-up">
        <div className="flex items-start justify-between mb-6">
          <div className="flex-1">
            <h1 className="text-4xl font-bold text-gradient-primary mb-4">
              {poll.title}
            </h1>
            {poll.description && (
              <p className="text-slate-600 text-lg leading-relaxed mb-6">
                {poll.description}
              </p>
            )}
          </div>
          
          <div className="flex items-center space-x-3 ml-6">
            {poll.isPrivate ? (
              <FaLock className="text-slate-400" title="Private Poll" />
            ) : (
              <FaGlobe className="text-slate-400" title="Public Poll" />
            )}
            <span className={`badge ${poll.isActive ? 'badge-success' : 'badge-error'}`}>
              {poll.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        {/* Creator Info */}
        <div className="flex items-center space-x-3 mb-5">
          {poll.creator?.avatar ? (
            <img 
              src={poll.creator.avatar} 
              alt={poll.creator.username}
              className="w-10 h-10 rounded-full ring-2 ring-primary-200"
            />
          ) : (
            <div className="w-10 h-10 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center">
              <FaUser className="text-primary-600" />
            </div>
          )}
          <div className="flex-1">
            <span className="text-sm font-medium text-slate-700">
              {poll.creator?.username || 'Anonymous'}
            </span>
            <span className="text-slate-400 mx-2">•</span>
            <span className="text-sm text-slate-500">
              {formatDistanceToNow(new Date(poll.createdAt), { addSuffix: true })}
            </span>
          </div>
        </div>

        {/* Category and Tags */}
        <div className="flex items-center space-x-2 mb-5">
          <span className="badge badge-primary">
            {poll.category}
          </span>
          {poll.tags?.map(tag => (
            <span key={tag} className="badge badge-secondary">
              #{tag}
            </span>
          ))}
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between text-sm text-slate-500 mb-6">
          <div className="flex items-center space-x-6">
            <span className="flex items-center space-x-2">
              <FaVoteYea className="text-slate-400" />
              <span className="font-medium">{totalVotes} votes</span>
            </span>
            <span className="flex items-center space-x-2">
              <FaTag className="text-slate-400" />
              <span className="font-medium">{poll.options.length} options</span>
            </span>
          </div>
          {poll.expiresAt && (
            <div className="flex items-center space-x-2">
              <FaClock className="text-slate-400" />
              <span className="font-medium">
                {new Date() > new Date(poll.expiresAt) 
                  ? 'Expired' 
                  : `Expires ${formatDistanceToNow(new Date(poll.expiresAt), { addSuffix: true })}`
                }
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-3">
          <button
            onClick={sharePoll}
            className="btn btn-secondary flex items-center space-x-2 group"
          >
            <FaShare className="group-hover:scale-110 transition-transform duration-200" />
            <span>Share</span>
          </button>
          
          {isCreator && (
            <>
              <button
                onClick={() => navigate(`/analytics/${id}`)}
                className="btn btn-secondary flex items-center space-x-2 group"
              >
                <FaChartBar className="group-hover:scale-110 transition-transform duration-200" />
                <span>Analytics</span>
              </button>
              <button
                onClick={() => navigate(`/edit/${id}`)}
                className="btn btn-secondary flex items-center space-x-2 group"
              >
                <FaEdit className="group-hover:scale-110 transition-transform duration-200" />
                <span>Edit</span>
              </button>
              <button
                onClick={handleDelete}
                className="btn btn-danger flex items-center space-x-2 group"
              >
                <FaTrash className="group-hover:scale-110 transition-transform duration-200" />
                <span>Delete</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Poll Options */}
      <div className="card card-hover animate-fade-in-up" style={{animationDelay: '0.2s'}}>
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Vote Options</h2>
        
        <div className="space-y-4">
          {poll.options.map((option, index) => (
            <div
              key={index}
              className={`poll-option group ${selectedOption === index ? 'selected' : ''} ${
                showResults ? 'voted' : ''
              }`}
              onClick={() => !showResults && canVote && setSelectedOption(index)}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <span className="text-lg font-medium text-slate-700">{option.text}</span>
                  {showResults && (
                    <div className="mt-3">
                      <div className="flex justify-between text-sm text-slate-600 mb-2">
                        <span className="font-medium">{option.votes} votes</span>
                        <span className="font-semibold">{totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0}%</span>
                      </div>
                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0}%`,
                            backgroundColor: option.color
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
                
                {userVote === index && (
                  <div className="ml-4 text-primary-600">
                    <FaVoteYea className="text-lg" />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Vote Button */}
        {canVote && !showResults && (
          <div className="mt-8">
            <button
              onClick={handleVote}
              disabled={voting || selectedOption === null}
              className="w-full btn btn-primary btn-lg group hover-glow"
            >
              {voting ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="spinner w-4 h-4"></div>
                  <span>Voting...</span>
                </div>
              ) : (
                <span className="group-hover:scale-105 transition-transform duration-200">Cast Vote</span>
              )}
            </button>
          </div>
        )}

        {/* Results Summary */}
        {showResults && (
          <div className="mt-8 p-6 bg-gradient-to-r from-slate-50 to-blue-50 rounded-2xl border border-slate-200">
            <h3 className="text-xl font-bold text-slate-800 mb-4">Results Summary</h3>
            <div className="grid grid-cols-2 gap-6 text-sm">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                  <FaVoteYea className="text-primary-600 text-sm" />
                </div>
                <div>
                  <span className="text-slate-600">Total Votes:</span>
                  <span className="ml-2 font-bold text-slate-800">{totalVotes}</span>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-success-100 rounded-lg flex items-center justify-center">
                  <span className={`text-sm ${poll.isActive ? 'text-success-600' : 'text-error-600'}`}>
                    {poll.isActive ? '✓' : '✗'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-600">Status:</span>
                  <span className={`ml-2 font-bold ${
                    poll.isActive ? 'text-success-600' : 'text-error-600'
                  }`}>
                    {poll.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PollDetail;
