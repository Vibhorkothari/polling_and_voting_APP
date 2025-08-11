import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { 
  FaEye, 
  FaVoteYea, 
  FaClock, 
  FaLock, 
  FaGlobe,
  FaUser
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const PollCard = ({ poll }) => {
  const [voting, setVoting] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showResults, setShowResults] = useState(false);


  const handleVote = async () => {
    if (!selectedOption) {
      toast.error('Please select an option to vote');
      return;
    }

    setVoting(true);
    try {
      await axios.post('/api/votes', {
        pollId: poll._id,
        optionIndex: selectedOption
      });
      
      toast.success('Vote cast successfully!');
      setShowResults(true);
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to cast vote';
      toast.error(message);
    } finally {
      setVoting(false);
    }
  };

  const getStatusColor = () => {
    if (!poll.isActive) return 'text-red-600';
    if (poll.expiresAt && new Date() > new Date(poll.expiresAt)) return 'text-red-600';
    return 'text-green-600';
  };

  const getStatusText = () => {
    if (!poll.isActive) return 'Inactive';
    if (poll.expiresAt && new Date() > new Date(poll.expiresAt)) return 'Expired';
    return 'Active';
  };

  const totalVotes = poll.options.reduce((sum, option) => sum + option.votes, 0);

  return (
    <div className="card hover:shadow-lg transition-shadow duration-200">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
            {poll.title}
          </h3>
          {poll.description && (
            <p className="text-gray-600 text-sm line-clamp-2 mb-2">
              {poll.description}
            </p>
          )}
        </div>
        <div className="flex items-center space-x-2 ml-4">
          {poll.isPrivate ? (
            <FaLock className="text-gray-400" title="Private Poll" />
          ) : (
            <FaGlobe className="text-gray-400" title="Public Poll" />
          )}
          <span className={`text-xs font-medium ${getStatusColor()}`}>
            {getStatusText()}
          </span>
        </div>
      </div>

      {/* Creator Info */}
      <div className="flex items-center space-x-2 mb-4">
        {poll.creator?.avatar ? (
          <img 
            src={poll.creator.avatar} 
            alt={poll.creator.username}
            className="w-6 h-6 rounded-full"
          />
        ) : (
          <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center">
            <FaUser className="text-primary-600 text-xs" />
          </div>
        )}
        <span className="text-sm text-gray-600">
          {poll.creator?.username || 'Anonymous'}
        </span>
        <span className="text-gray-400">•</span>
        <span className="text-sm text-gray-500">
          {formatDistanceToNow(new Date(poll.createdAt), { addSuffix: true })}
        </span>
      </div>

      {/* Category and Tags */}
      <div className="flex items-center space-x-2 mb-4">
        <span className="px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded-full">
          {poll.category}
        </span>
        {poll.tags?.slice(0, 2).map(tag => (
          <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
            #{tag}
          </span>
        ))}
        {poll.tags?.length > 2 && (
          <span className="text-xs text-gray-500">
            +{poll.tags.length - 2} more
          </span>
        )}
      </div>

      {/* Poll Options */}
      <div className="space-y-2 mb-4">
        {poll.options.slice(0, 3).map((option, index) => (
          <div
            key={index}
            className={`poll-option ${selectedOption === index ? 'selected' : ''} ${
              showResults ? 'voted' : ''
            }`}
            onClick={() => !showResults && setSelectedOption(index)}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{option.text}</span>
              {showResults && (
                <span className="text-sm text-gray-600">
                  {option.votes} votes ({Math.round((option.votes / totalVotes) * 100)}%)
                </span>
              )}
            </div>
            {showResults && (
              <div className="progress-bar mt-2">
                <div
                  className="progress-fill"
                  style={{
                    width: `${(option.votes / totalVotes) * 100}%`,
                    backgroundColor: option.color
                  }}
                />
              </div>
            )}
          </div>
        ))}
        {poll.options.length > 3 && (
          <div className="text-sm text-gray-500 text-center">
            +{poll.options.length - 3} more options
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
        <div className="flex items-center space-x-4">
          <span className="flex items-center space-x-1">
            <FaVoteYea />
            <span>{totalVotes} votes</span>
          </span>
          <span className="flex items-center space-x-1">
            <FaEye />
            <span>{poll.options.length} options</span>
          </span>
        </div>
        {poll.expiresAt && (
          <div className="flex items-center space-x-1">
            <FaClock />
            <span>
              {new Date() > new Date(poll.expiresAt) 
                ? 'Expired' 
                : `Expires ${formatDistanceToNow(new Date(poll.expiresAt), { addSuffix: true })}`
              }
            </span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex space-x-2">
        <Link
          to={`/poll/${poll._id}`}
          className="flex-1 btn btn-secondary text-center"
        >
          View Details
        </Link>
        {!showResults && poll.isActive && (
          <button
            onClick={handleVote}
            disabled={voting || !selectedOption}
            className="flex-1 btn btn-primary"
          >
            {voting ? 'Voting...' : 'Vote'}
          </button>
        )}
      </div>
    </div>
  );
};

export default PollCard;
