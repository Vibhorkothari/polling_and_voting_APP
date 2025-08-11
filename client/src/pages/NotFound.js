import React from 'react';
import { Link } from 'react-router-dom';
import { FaHome, FaPoll } from 'react-icons/fa';

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center">
        <div className="mx-auto h-24 w-24 flex items-center justify-center rounded-full bg-red-100 mb-6">
          <FaPoll className="h-12 w-12 text-red-600" />
        </div>
        
        <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          Page Not Found
        </h2>
        <p className="text-gray-600 mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        
        <div className="space-y-4">
          <Link
            to="/"
            className="inline-flex items-center space-x-2 btn btn-primary"
          >
            <FaHome />
            <span>Go Home</span>
          </Link>
          
          <div className="text-sm text-gray-500">
            Or{' '}
            <Link to="/create" className="text-primary-600 hover:text-primary-500">
              create a new poll
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;

