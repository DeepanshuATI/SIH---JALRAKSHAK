'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { FaUser, FaSignOutAlt, FaCog, FaUserCog } from 'react-icons/fa';
import { authAPI } from '@/services/api';

interface User {
  name: string;
  email: string;
}

export default function ProfileIcon() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUserData = async () => {
    try {
      const response = await authAPI.getUser();
      const userData = response.data.user;
      setUser({
        name: userData.name,
        email: userData.email
      });
      // Store user data in localStorage
      localStorage.setItem('userData', JSON.stringify({
        name: userData.name,
        email: userData.email
      }));
    } catch (error) {
      console.error('Failed to fetch user data:', error);
      // If API call fails, try to get from localStorage
      const storedUser = localStorage.getItem('userData');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
      // Check if we have stored user data first
      const storedUser = localStorage.getItem('userData');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
        setIsLoading(false);
        // Still fetch fresh data in background
        fetchUserData();
      } else {
        // Fetch user data from API
        fetchUserData();
      }
    } else {
      setIsAuthenticated(false);
      setUser(null);
      setIsLoading(false);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    setIsAuthenticated(false);
    setUser(null);
    setShowDropdown(false);
    router.push('/login');
  };

  const refreshUserData = () => {
    if (isAuthenticated) {
      fetchUserData();
    }
  };

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };

  return (
    <div className="relative">
      {/* Profile Icon Button */}
      <motion.button
        onClick={toggleDropdown}
        className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-white shadow-lg hover:shadow-xl transition-all duration-300"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {isAuthenticated ? (
          <FaUserCog className="text-xl" />
        ) : (
          <FaUser className="text-xl" />
        )}
      </motion.button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute right-0 top-16 w-72 bg-white rounded-2xl shadow-2xl border border-cyan-200/50 overflow-hidden z-50"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-cyan-500 to-blue-600 p-4 text-white">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  {isAuthenticated ? (
                    <FaUserCog className="text-xl" />
                  ) : (
                    <FaUser className="text-xl" />
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-lg">
                    {isAuthenticated ? (user ? `${user.name}'s Profile` : 'User Profile') : 'Welcome Guest'}
                  </h3>
                  <p className="text-cyan-100 text-sm">
                    {isAuthenticated ? 'Manage your account' : 'Sign in to continue'}
                  </p>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-4">
              {isAuthenticated && user ? (
                // Logged in user content
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-cyan-50 to-blue-50 p-4 rounded-xl border border-cyan-200/50">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full flex items-center justify-center text-white">
                        <span className="font-semibold text-lg">
                          {isLoading ? '...' : user.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-800">
                          {isLoading ? 'Loading...' : user.name}
                        </h4>
                        <p className="text-slate-600 text-sm">
                          {isLoading ? 'Loading...' : user.email}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        setShowDropdown(false);
                        router.push('/dashboard/settings');
                      }}
                      className="w-full flex items-center gap-3 p-3 text-left text-slate-700 hover:bg-cyan-50 rounded-xl transition-colors duration-200"
                    >
                      <FaCog className="text-cyan-500" />
                      <span>Settings</span>
                    </button>
                    
                    <button
                      onClick={() => {
                        refreshUserData();
                        setShowDropdown(false);
                      }}
                      className="w-full flex items-center gap-3 p-3 text-left text-slate-700 hover:bg-cyan-50 rounded-xl transition-colors duration-200"
                    >
                      <FaUser className="text-cyan-500" />
                      <span>Refresh Profile</span>
                    </button>
                    
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 p-3 text-left text-red-600 hover:bg-red-50 rounded-xl transition-colors duration-200"
                    >
                      <FaSignOutAlt className="text-red-500" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              ) : (
                // Guest user content
                <div className="space-y-4">
                  <div className="text-center py-4">
                    <div className="w-16 h-16 bg-gradient-to-r from-cyan-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <FaUser className="text-2xl text-cyan-500" />
                    </div>
                    <h4 className="text-lg font-semibold text-slate-800 mb-2">Join AquaTrack</h4>
                    <p className="text-slate-600 text-sm">
                      Track your water usage, set goals, and contribute to water conservation
                    </p>
                  </div>

                  <div className="space-y-3">
                    <button
                      onClick={() => {
                        setShowDropdown(false);
                        router.push('/login');
                      }}
                      className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 hover:shadow-lg transform hover:scale-105"
                    >
                      Sign In
                    </button>
                    
                    <button
                      onClick={() => {
                        setShowDropdown(false);
                        router.push('/signup');
                      }}
                      className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-green-600 hover:to-emerald-700 transition-all duration-300 hover:shadow-lg transform hover:scale-105"
                    >
                      Create Account
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop to close dropdown when clicking outside */}
      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40"
            onClick={() => setShowDropdown(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
