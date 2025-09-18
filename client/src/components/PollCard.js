import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import axios from 'axios';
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


  const getStatusText = () => {
    if (!poll.isActive) return 'Inactive';
    if (poll.expiresAt && new Date() > new Date(poll.expiresAt)) return 'Expired';
    return 'Active';
  };

  const totalVotes = poll.options.reduce((sum, option) => sum + option.votes, 0);

  return (
    <div className="card card-hover group">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-slate-900 mb-3 line-clamp-2 group-hover:text-primary-700 transition-colors duration-200">
            {poll.title}
          </h3>
          {poll.description && (
            <p className="text-slate-600 text-sm line-clamp-2 mb-3">
              {poll.description}
            </p>
          )}
        </div>
        <div className="flex items-center space-x-3 ml-4">
          {poll.isPrivate ? (
            <FaLock className="text-slate-400 group-hover:text-slate-600 transition-colors duration-200" title="Private Poll" />
          ) : (
            <FaGlobe className="text-slate-400 group-hover:text-slate-600 transition-colors duration-200" title="Public Poll" />
          )}
          <span className={`badge ${getStatusText() === 'Active' ? 'badge-success' : 'badge-error'}`}>
            {getStatusText()}
          </span>
        </div>
      </div>

      {/* Creator Info */}
      <div className="flex items-center space-x-3 mb-5">
        {poll.creator?.avatar ? (
          <img 
            src={poll.creator.avatar} 
            alt={poll.creator.username}
            className="w-8 h-8 rounded-full ring-2 ring-primary-200 group-hover:ring-primary-400 transition-all duration-200"
          />
        ) : (
          <div className="w-8 h-8 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
            <FaUser className="text-primary-600 text-sm" />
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
        {poll.tags?.slice(0, 2).map(tag => (
          <span key={tag} className="badge badge-secondary">
            #{tag}
          </span>
        ))}
        {poll.tags?.length > 2 && (
          <span className="text-xs text-slate-500 font-medium">
            +{poll.tags.length - 2} more
          </span>
        )}
      </div>

      {/* Poll Options */}
      <div className="space-y-3 mb-6">
        {poll.options.slice(0, 3).map((option, index) => (
          <div
            key={index}
            className={`poll-option group ${selectedOption === index ? 'selected' : ''} ${
              showResults ? 'voted' : ''
            }`}
            onClick={() => !showResults && setSelectedOption(index)}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">{option.text}</span>
              {showResults && (
                <span className="text-sm font-semibold text-slate-600">
                  {option.votes} votes ({Math.round((option.votes / totalVotes) * 100)}%)
                </span>
              )}
            </div>
            {showResults && (
              <div className="progress-bar mt-3">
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
          <div className="text-sm text-slate-500 text-center font-medium py-2">
            +{poll.options.length - 3} more options
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="flex items-center justify-between text-sm text-slate-500 mb-6">
        <div className="flex items-center space-x-6">
          <span className="flex items-center space-x-2 group-hover:text-primary-600 transition-colors duration-200">
            <FaVoteYea className="text-slate-400 group-hover:text-primary-500 transition-colors duration-200" />
            <span className="font-medium">{totalVotes} votes</span>
          </span>
          <span className="flex items-center space-x-2 group-hover:text-primary-600 transition-colors duration-200">
            <FaEye className="text-slate-400 group-hover:text-primary-500 transition-colors duration-200" />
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
      <div className="flex space-x-3">
        <Link
          to={`/poll/${poll._id}`}
          className="flex-1 btn btn-secondary text-center group"
        >
          <span className="group-hover:scale-105 transition-transform duration-200">View Details</span>
        </Link>
        {!showResults && poll.isActive && (
          <button
            onClick={handleVote}
            disabled={voting || !selectedOption}
            className="flex-1 btn btn-primary group"
          >
            {voting ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="spinner w-4 h-4"></div>
                <span>Voting...</span>
              </div>
            ) : (
              <span className="group-hover:scale-105 transition-transform duration-200">Vote</span>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default PollCard;
