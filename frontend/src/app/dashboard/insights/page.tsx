// app/dashboard/insights/page.js
'use client';

import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

// Mock data for historical usage
const weeklyData = [
  { name: 'Last Wk', usage: 1120 },
  { name: 'This Wk', usage: 980 },
];

const breakdownData = [
  { name: 'Bathroom', value: 400 },
  { name: 'Kitchen', value: 300 },
  { name: 'Laundry', value: 200 },
  { name: 'Outdoor', value: 100 },
];
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export default function InsightsPage() {
    const router = useRouter();
    const [showLoginPopup, setShowLoginPopup] = useState(false);

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex items-center mb-8">
                <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center mr-4">
                    <span className="text-2xl">📊</span>
                </div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
                    Usage Insights
                </h1>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-cyan-200/50 h-96">
                    <div className="flex items-center mb-6">
                        <span className="text-2xl mr-3">📈</span>
                        <h2 className="text-xl font-semibold text-cyan-700">Weekly Comparison</h2>
                    </div>
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                            <div className="w-32 h-32 bg-gradient-to-r from-cyan-100 to-blue-100 rounded-full flex items-center justify-center mb-4">
                                <span className="text-4xl">📊</span>
                            </div>
                            <p className="text-cyan-600">This chart will compare your water usage week over week.</p>
                        </div>
                    </div>
                </div>
                
                <div className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-cyan-200/50 h-96">
                    <div className="flex items-center mb-6">
                        <span className="text-2xl mr-3">🥧</span>
                        <h2 className="text-xl font-semibold text-cyan-700">Usage Breakdown</h2>
                    </div>
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                            <div className="w-32 h-32 bg-gradient-to-r from-cyan-100 to-blue-100 rounded-full flex items-center justify-center mb-4">
                                <span className="text-4xl">🥧</span>
                            </div>
                            <p className="text-cyan-600">This chart will show where your water is being used the most.</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-8 bg-gradient-to-r from-cyan-50 to-blue-50 border-l-4 border-cyan-500 text-cyan-800 p-6 rounded-xl shadow-lg"
            >
                <div className="flex items-start">
                    <span className="text-3xl mr-4">💡</span>
                    <div>
                        <h3 className="font-bold text-lg mb-2">Smart Tip</h3>
                        <p>Your usage this week is 12% lower than last week! Keep up the great work. Try shortening your shower by 2 minutes to save even more.</p>
                    </div>
                </div>
            </motion.div>

            <div className="mt-8 text-center">
                <button
                    onClick={() => setShowLoginPopup(true)}
                    className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                    Get Personalized Insights
                </button>
            </div>

            {/* Small Login Popup */}
            {showLoginPopup && (
                <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="bg-white rounded-2xl p-6 shadow-2xl border border-cyan-200 max-w-sm w-full mx-4"
                    >
                        <div className="text-center">
                            <div className="w-16 h-16 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <span className="text-4xl">🔒</span>
                            </div>
                            <h3 className="text-lg font-bold text-cyan-800 mb-2">Login Required</h3>
                            <p className="text-cyan-600 mb-4 text-sm">
                                Please log in to get personalized water usage insights and analytics.
                            </p>
                            <div className="space-x-3">
                                <button
                                    onClick={() => router.push('/login')}
                                    className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 text-sm"
                                >
                                    Login
                                </button>
                                <button
                                    onClick={() => setShowLoginPopup(false)}
                                    className="px-4 py-2 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-all duration-300 text-sm"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </motion.div>
    );
}