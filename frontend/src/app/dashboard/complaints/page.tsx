'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { waterAPI } from '../../../services/api';

export default function ComplaintsPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [form, setForm] = useState({
    location: '',
    description: '',
    contact: '',
    severity: 'medium',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showLoginPopup, setShowLoginPopup] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      setShowLoginPopup(true);
      return;
    }
    
    setError('');
    setSuccess('');
    if (!form.location || !form.description) {
      setError('Please provide both location and description.');
      return;
    }
    try {
      setLoading(true);
      await waterAPI.fileComplaint({
        location: form.location,
        description: form.description,
        contact: form.contact || undefined,
        severity: form.severity as 'low' | 'medium' | 'high',
      });
      setSuccess('Complaint submitted successfully. Authorities have been notified.');
      setForm({ location: '', description: '', contact: '', severity: 'medium' });
    } catch (err: any) {
      setError(err.response?.data?.msg || 'Failed to submit complaint');
    } finally {
      setLoading(false);
    }
  };

  const closeLoginPopup = () => {
    setShowLoginPopup(false);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="flex items-center mb-8">
        <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center mr-4">
          <span className="text-2xl">🚨</span>
        </div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
          File a Leakage Complaint
        </h1>
      </div>

      <motion.form onSubmit={submit} className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-cyan-200/50 space-y-4">
        <div>
          <label className="block text-sm font-medium text-cyan-700 mb-2">Location</label>
          <input
            type="text"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="w-full px-4 py-2 border border-cyan-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            placeholder="e.g., 221B Baker Street, Near main valve"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-cyan-700 mb-2">Severity</label>
          <select
            value={form.severity}
            onChange={(e) => setForm({ ...form, severity: e.target.value })}
            className="w-full px-4 py-2 border border-cyan-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-cyan-700 mb-2">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-4 py-2 border border-cyan-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            rows={4}
            placeholder="Describe the leakage, when it occurs, any photos/links, etc."
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-cyan-700 mb-2">Contact (optional)</label>
          <input
            type="text"
            value={form.contact}
            onChange={(e) => setForm({ ...form, contact: e.target.value })}
            className="w-full px-4 py-2 border border-cyan-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            placeholder="Phone or email"
          />
        </div>

        {error && <div className="text-red-600 bg-red-50 p-3 rounded-lg text-sm">{error}</div>}
        {success && <div className="text-green-600 bg-green-50 p-3 rounded-lg text-sm">{success}</div>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 disabled:opacity-50"
        >
          {loading ? 'Submitting...' : 'Submit Complaint'}
        </button>
      </motion.form>

      {/* Login Required Popup */}
      {showLoginPopup && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ease-out"
          style={{ 
            backgroundColor: 'rgba(0, 0, 0, 0.6)', 
            backdropFilter: 'blur(12px)' 
          }}
        >
                                           <div 
              className="bg-gradient-to-br from-white via-cyan-50 to-blue-50 rounded-3xl shadow-2xl border-2 border-cyan-300/30 max-w-md w-full transform transition-all duration-300 ease-out overflow-hidden"
            style={{ 
              transform: 'scale(1) translateY(0)', 
              opacity: 1,
              animation: 'modalSlideIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards'
            }}
          >
                         {/* Header with water drop icon */}
             <div className="bg-gradient-to-r from-cyan-500 to-blue-600 p-6 text-white relative overflow-hidden rounded-t-3xl">
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-20"></div>
              <div className="relative z-10 flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold">Login Required</h3>
                  <p className="text-cyan-100 text-sm">
                    You need to be logged in to submit complaints
                  </p>
                </div>
              </div>
            </div>

                         {/* Content */}
             <div className="p-6 text-center">
               <div className="w-16 h-16 bg-gradient-to-br from-cyan-200 to-blue-200 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                 <svg className="w-8 h-8 text-cyan-700" fill="currentColor" viewBox="0 0 20 20">
                   <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                 </svg>
               </div>
               <h4 className="text-lg font-semibold text-slate-800 mb-2">Authentication Required</h4>
               <p className="text-slate-600 text-sm mb-6 font-medium">
                 To submit water leakage complaints, please log in to your account or create a new one.
               </p>
              
              <div className="flex gap-3">
                <button
                  onClick={() => router.push('/login')}
                  className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-300 hover:shadow-lg transform hover:scale-105"
                >
                  Login
                </button>
                <button
                  onClick={() => router.push('/signup')}
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-300 hover:shadow-lg transform hover:scale-105"
                >
                  Sign Up
                </button>
              </div>
            </div>

                         {/* Close button */}
             <div className="p-6 pt-0 rounded-b-3xl">
               <button
                 onClick={closeLoginPopup}
                 className="w-full bg-gradient-to-r from-slate-500 to-slate-600 hover:from-slate-600 hover:to-slate-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-300 hover:shadow-lg transform hover:scale-105"
               >
                 Cancel
               </button>
             </div>
          </div>
        </div>
      )}

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes modalSlideIn {
          0% {
            opacity: 0;
            transform: scale(0.8) translateY(30px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
      `}</style>
    </motion.div>
  );
}


