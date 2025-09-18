import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  FaPlus, 
  FaTrash, 
  FaEye, 
  FaLock,
  FaGlobe,
  FaPalette,
  FaVoteYea,
  FaUser
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const CreatePoll = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    options: [
      { text: '', color: '#3B82F6' },
      { text: '', color: '#EF4444' }
    ],
    category: 'general',
    tags: [],
    isPrivate: false,
    allowMultipleVotes: false,
    showResults: true,
    expiresAt: '',
    settings: {
      requireAuth: false,
      ipLimit: true,
      sessionLimit: true
    }
  });

  const categories = [
    { value: 'general', label: 'General' },
    { value: 'politics', label: 'Politics' },
    { value: 'entertainment', label: 'Entertainment' },
    { value: 'sports', label: 'Sports' },
    { value: 'technology', label: 'Technology' },
    { value: 'other', label: 'Other' }
  ];

  const defaultColors = [
    '#3B82F6', '#EF4444', '#10B981', '#F59E0B',
    '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleOptionChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      options: prev.options.map((option, i) => 
        i === index ? { ...option, [field]: value } : option
      )
    }));
  };

  const addOption = () => {
    if (formData.options.length < 10) {
      const newColor = defaultColors[formData.options.length % defaultColors.length];
      setFormData(prev => ({
        ...prev,
        options: [...prev.options, { text: '', color: newColor }]
      }));
    }
  };

  const removeOption = (index) => {
    if (formData.options.length > 2) {
      setFormData(prev => ({
        ...prev,
        options: prev.options.filter((_, i) => i !== index)
      }));
    }
  };

  const handleTagInput = (e) => {
    const value = e.target.value;
    if (value.includes(',')) {
      const newTags = value.split(',').map(tag => tag.trim()).filter(tag => tag);
      setFormData(prev => ({
        ...prev,
        tags: [...new Set([...prev.tags, ...newTags])].slice(0, 10)
      }));
      e.target.value = '';
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      toast.error('Please enter a poll title');
      return false;
    }

    if (formData.title.length > 200) {
      toast.error('Title must be less than 200 characters');
      return false;
    }

    const validOptions = formData.options.filter(option => option.text.trim());
    if (validOptions.length < 2) {
      toast.error('Please add at least 2 options');
      return false;
    }

    if (formData.description && formData.description.length > 1000) {
      toast.error('Description must be less than 1000 characters');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      const pollData = {
        ...formData,
        options: formData.options.filter(option => option.text.trim())
      };

      const response = await axios.post('/api/polls', pollData);
      
      toast.success('Poll created successfully!');
      navigate(`/poll/${response.data.poll._id}`);
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create poll';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pt-20">
      <div className="text-center mb-12 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-100/50 via-purple-100/50 to-accent-100/50 rounded-3xl blur-3xl -z-10"></div>
        <div className="relative">
          <h1 className="text-4xl md:text-5xl font-bold text-gradient-primary mb-4 animate-fade-in-up">
            Create a New Poll
          </h1>
          <p className="text-xl text-slate-600 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
            Share your question with the world and get instant feedback
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Information */}
        <div className="card card-hover animate-fade-in-up" style={{animationDelay: '0.4s'}}>
          <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg flex items-center justify-center mr-3">
              <span className="text-primary-600 font-bold">1</span>
            </div>
            Basic Information
          </h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-3">
                Poll Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="What's your question?"
                className="input"
                maxLength={200}
                required
              />
              <div className="text-xs text-slate-500 mt-2 font-medium">
                {formData.title.length}/200 characters
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-3">
                Description (Optional)
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Add more context to your poll..."
                className="input resize-none"
                rows={4}
                maxLength={1000}
              />
              <div className="text-xs text-slate-500 mt-2 font-medium">
                {formData.description.length}/1000 characters
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => handleInputChange('category', e.target.value)}
                  className="input"
                >
                  {categories.map(cat => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Tags (Optional)
                </label>
                <input
                  type="text"
                  onKeyUp={handleTagInput}
                  placeholder="Type tags separated by commas..."
                  className="input"
                />
              </div>
            </div>

            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.tags.map(tag => (
                  <span
                    key={tag}
                    className="badge badge-primary flex items-center group"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-2 text-primary-600 hover:text-primary-800 transition-colors duration-200"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Poll Options */}
        <div className="card card-hover animate-fade-in-up" style={{animationDelay: '0.6s'}}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-800 flex items-center">
              <div className="w-8 h-8 bg-gradient-to-br from-accent-100 to-accent-200 rounded-lg flex items-center justify-center mr-3">
                <span className="text-accent-600 font-bold">2</span>
              </div>
              Poll Options
            </h2>
            <button
              type="button"
              onClick={addOption}
              disabled={formData.options.length >= 10}
              className="btn btn-secondary flex items-center space-x-2 group"
            >
              <FaPlus className="group-hover:scale-110 transition-transform duration-200" />
              <span>Add Option</span>
            </button>
          </div>

          <div className="space-y-4">
            {formData.options.map((option, index) => (
              <div key={index} className="flex items-center space-x-4 p-4 border border-slate-200 rounded-xl hover:border-primary-300 transition-colors duration-200">
                <div className="flex-1">
                  <input
                    type="text"
                    value={option.text}
                    onChange={(e) => handleOptionChange(index, 'text', e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    className="input"
                    required
                  />
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="relative group">
                    <input
                      type="color"
                      value={option.color}
                      onChange={(e) => handleOptionChange(index, 'color', e.target.value)}
                      className="w-12 h-12 rounded-xl border-2 border-slate-200 cursor-pointer hover:border-primary-300 transition-colors duration-200"
                    />
                    <FaPalette className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white pointer-events-none group-hover:scale-110 transition-transform duration-200" />
                  </div>
                  
                  {formData.options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOption(index)}
                      className="p-3 text-error-500 hover:text-error-700 hover:bg-error-50 rounded-xl transition-all duration-200 group"
                    >
                      <FaTrash className="group-hover:scale-110 transition-transform duration-200" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Poll Settings */}
        <div className="card card-hover animate-fade-in-up" style={{animationDelay: '0.8s'}}>
          <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center">
            <div className="w-8 h-8 bg-gradient-to-br from-success-100 to-success-200 rounded-lg flex items-center justify-center mr-3">
              <span className="text-success-600 font-bold">3</span>
            </div>
            Poll Settings
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:border-primary-300 transition-colors duration-200">
                <div className="flex items-center space-x-3">
                  {formData.isPrivate ? <FaLock className="text-slate-600" /> : <FaGlobe className="text-slate-600" />}
                  <span className="font-semibold text-slate-700">Privacy</span>
                </div>
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={formData.isPrivate}
                    onChange={(e) => handleInputChange('isPrivate', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className={`toggle ${formData.isPrivate ? 'toggle-checked' : 'toggle-unchecked'}`}>
                    <div className={`toggle-thumb ${formData.isPrivate ? 'toggle-thumb-checked' : 'toggle-thumb-unchecked'}`}></div>
                  </div>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:border-primary-300 transition-colors duration-200">
                <div className="flex items-center space-x-3">
                  <FaEye className="text-slate-600" />
                  <span className="font-semibold text-slate-700">Show Results</span>
                </div>
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={formData.showResults}
                    onChange={(e) => handleInputChange('showResults', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className={`toggle ${formData.showResults ? 'toggle-checked' : 'toggle-unchecked'}`}>
                    <div className={`toggle-thumb ${formData.showResults ? 'toggle-thumb-checked' : 'toggle-thumb-unchecked'}`}></div>
                  </div>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:border-primary-300 transition-colors duration-200">
                <div className="flex items-center space-x-3">
                  <FaVoteYea className="text-slate-600" />
                  <span className="font-semibold text-slate-700">Allow Multiple Votes</span>
                </div>
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={formData.allowMultipleVotes}
                    onChange={(e) => handleInputChange('allowMultipleVotes', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className={`toggle ${formData.allowMultipleVotes ? 'toggle-checked' : 'toggle-unchecked'}`}>
                    <div className={`toggle-thumb ${formData.allowMultipleVotes ? 'toggle-thumb-checked' : 'toggle-thumb-unchecked'}`}></div>
                  </div>
                </label>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Expiration Date (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={formData.expiresAt}
                  onChange={(e) => handleInputChange('expiresAt', e.target.value)}
                  className="input"
                />
              </div>

              <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:border-primary-300 transition-colors duration-200">
                <div className="flex items-center space-x-3">
                  <FaUser className="text-slate-600" />
                  <span className="font-semibold text-slate-700">Require Authentication</span>
                </div>
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={formData.settings.requireAuth}
                    onChange={(e) => handleInputChange('settings', {
                      ...formData.settings,
                      requireAuth: e.target.checked
                    })}
                    className="sr-only peer"
                  />
                  <div className={`toggle ${formData.settings.requireAuth ? 'toggle-checked' : 'toggle-unchecked'}`}>
                    <div className={`toggle-thumb ${formData.settings.requireAuth ? 'toggle-thumb-checked' : 'toggle-thumb-unchecked'}`}></div>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-4 animate-fade-in-up" style={{animationDelay: '1s'}}>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn btn-secondary btn-lg group"
          >
            <span className="group-hover:scale-105 transition-transform duration-200">Cancel</span>
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary btn-lg flex items-center space-x-2 group hover-glow"
          >
            {loading ? (
              <>
                <div className="spinner w-4 h-4"></div>
                <span>Creating...</span>
              </>
            ) : (
              <>
                <FaPlus className="group-hover:scale-110 transition-transform duration-200" />
                <span className="group-hover:scale-105 transition-transform duration-200">Create Poll</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePoll;
