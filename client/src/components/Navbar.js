import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  FaPoll, 
  FaUser, 
  FaSignOutAlt, 
  FaBars, 
  FaTimes,
  FaPlus,
  FaChartBar,
  FaUserShield
} from 'react-icons/fa';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-white/20 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="relative">
              <FaPoll className="text-2xl text-primary-600 group-hover:scale-110 transition-transform duration-300" />
              <div className="absolute -inset-1 bg-primary-100 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"></div>
            </div>
            <span className="text-xl font-bold text-gradient-primary group-hover:scale-105 transition-transform duration-300">TrustBallot</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-2">
            <Link 
              to="/" 
              className="px-4 py-2 text-slate-700 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all duration-200 font-medium"
            >
              Home
            </Link>
            
            {isAuthenticated ? (
              <>
                <Link 
                  to="/create" 
                  className="flex items-center space-x-2 px-4 py-2 text-slate-700 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all duration-200 font-medium group"
                >
                  <FaPlus className="text-sm group-hover:scale-110 transition-transform duration-200" />
                  <span>Create Poll</span>
                </Link>
                <Link 
                  to="/dashboard" 
                  className="flex items-center space-x-2 px-4 py-2 text-slate-700 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all duration-200 font-medium group"
                >
                  <FaChartBar className="text-sm group-hover:scale-110 transition-transform duration-200" />
                  <span>Dashboard</span>
                </Link>
                
                {/* Admin Link - Only show for admin users */}
                {user?.role && ['admin', 'superadmin'].includes(user.role) && (
                  <Link 
                    to="/admin" 
                    className="flex items-center space-x-2 px-4 py-2 text-slate-700 hover:text-warning-600 hover:bg-warning-50 rounded-xl transition-all duration-200 font-medium group"
                  >
                    <FaUserShield className="text-sm group-hover:scale-110 transition-transform duration-200" />
                    <span>Admin</span>
                  </Link>
                )}
                
                {/* User Menu */}
                <div className="relative group">
                  <button className="flex items-center space-x-3 px-4 py-2 text-slate-700 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all duration-200 font-medium">
                    {user?.avatar ? (
                      <img 
                        src={user.avatar} 
                        alt={user.username}
                        className="w-8 h-8 rounded-full ring-2 ring-primary-200 group-hover:ring-primary-400 transition-all duration-200"
                      />
                    ) : (
                      <div className="w-8 h-8 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                        <FaUser className="text-primary-600 text-sm" />
                      </div>
                    )}
                    <span className="group-hover:scale-105 transition-transform duration-200">{user?.username}</span>
                  </button>
                  
                  {/* Dropdown Menu */}
                  <div className="absolute right-0 mt-2 w-56 bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 overflow-hidden">
                    <Link 
                      to="/profile" 
                      className="block px-4 py-3 text-slate-700 hover:bg-primary-50 transition-colors duration-200 font-medium"
                    >
                      Profile
                    </Link>
                    <button 
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-3 text-slate-700 hover:bg-red-50 hover:text-red-600 transition-colors duration-200 font-medium"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link 
                  to="/login" 
                  className="px-4 py-2 text-slate-700 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all duration-200 font-medium"
                >
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="btn btn-primary btn-sm"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            onClick={toggleMenu}
            className="md:hidden p-3 text-slate-700 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all duration-200"
          >
            {isMenuOpen ? <FaTimes className="text-lg" /> : <FaBars className="text-lg" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-white/20 py-6 bg-white/50 backdrop-blur-sm">
            <div className="flex flex-col space-y-2">
              <Link 
                to="/" 
                className="px-4 py-3 text-slate-700 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all duration-200 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              
              {isAuthenticated ? (
                <>
                  <Link 
                    to="/create" 
                    className="flex items-center space-x-3 px-4 py-3 text-slate-700 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all duration-200 font-medium group"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <FaPlus className="text-sm group-hover:scale-110 transition-transform duration-200" />
                    <span>Create Poll</span>
                  </Link>
                  <Link 
                    to="/dashboard" 
                    className="flex items-center space-x-3 px-4 py-3 text-slate-700 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all duration-200 font-medium group"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <FaChartBar className="text-sm group-hover:scale-110 transition-transform duration-200" />
                    <span>Dashboard</span>
                  </Link>
                  
                  {/* Admin Link - Only show for admin users */}
                  {user?.role && ['admin', 'superadmin'].includes(user.role) && (
                    <Link 
                      to="/admin" 
                      className="flex items-center space-x-3 px-4 py-3 text-slate-700 hover:text-warning-600 hover:bg-warning-50 rounded-xl transition-all duration-200 font-medium group"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <FaUserShield className="text-sm group-hover:scale-110 transition-transform duration-200" />
                      <span>Admin</span>
                    </Link>
                  )}
                  <Link 
                    to="/profile" 
                    className="px-4 py-3 text-slate-700 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all duration-200 font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="flex items-center space-x-3 px-4 py-3 text-slate-700 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200 font-medium group"
                  >
                    <FaSignOutAlt className="text-sm group-hover:scale-110 transition-transform duration-200" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    to="/login" 
                    className="px-4 py-3 text-slate-700 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all duration-200 font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link 
                    to="/register" 
                    className="btn btn-primary mx-4"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

