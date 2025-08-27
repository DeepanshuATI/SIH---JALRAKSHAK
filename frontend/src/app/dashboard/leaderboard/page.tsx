'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { jsonServerService } from '@/services/jsonServerApi';
import { useRouter } from 'next/navigation';

// Region data
const regions = [
    { id: 'nainital', name: 'Nainital', color: 'from-blue-500 to-cyan-600' },
    { id: 'bareilly', name: 'Bareilly', color: 'from-green-500 to-emerald-600' },
    { id: 'khatima', name: 'Khatima', color: 'from-orange-500 to-red-600' },
    { id: 'rudrapur', name: 'Rudrapur', color: 'from-purple-500 to-indigo-600' },
    { id: 'almora', name: 'Almora', color: 'from-teal-500 to-blue-600' },
];

export default function LeaderboardPage() {
    const router = useRouter();
    const [selectedRegion, setSelectedRegion] = useState<string>('');
    const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
    const [regionStats, setRegionStats] = useState<any>(null);
    const [showLoginPopup, setShowLoginPopup] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (selectedRegion) {
            fetchRegionData(selectedRegion);
        }
    }, [selectedRegion]);

    const fetchRegionData = async (regionName: string) => {
        setLoading(true);
        try {
            // Get users for the selected region
            const usersResponse = await jsonServerService.getUsers();
            const users = usersResponse.data.filter((user: any) => 
                user.region.toLowerCase() === regionName.toLowerCase()
            );

            // Get water usage data for each user
            const usersWithStats = await Promise.all(
                users.map(async (user: any) => {
                    const stats = await jsonServerService.getUserStats(user.id);
                    return {
                        ...user,
                        totalUsage: stats.totalUsage,
                        avgDailyUsage: stats.avgDailyUsage,
                        entries: stats.entries
                    };
                })
            );

            
            const sortedUsers = usersWithStats.sort((a: any, b: any) => a.totalUsage - b.totalUsage);
            
            // Add ranks
            const rankedUsers = sortedUsers.map((user: any, index: number) => ({
                ...user,
                rank: index + 1
            }));

            setLeaderboardData(rankedUsers);

            
            const totalUsers = rankedUsers.length;
            const totalWaterUsage = rankedUsers.reduce((sum: number, user: any) => sum + user.totalUsage, 0);
            const avgWaterUsage = totalUsers > 0 ? totalWaterUsage / totalUsers : 0;
            
            setRegionStats({
                totalUsers,
                totalWaterUsage,
                avgWaterUsage: Math.round(avgWaterUsage * 100) / 100,
                regionName: regions.find(r => r.id === selectedRegion)?.name || ''
            });
        } catch (error) {
            console.error('Error fetching region data:', error);
            setLeaderboardData([]);
            setRegionStats(null);
        } finally {
            setLoading(false);
        }
    };

    const getRankColor = (rank: number) => {
        switch (rank) {
            case 1: return 'bg-gradient-to-r from-yellow-400 to-yellow-500';
            case 2: return 'bg-gradient-to-r from-gray-300 to-gray-400';
            case 3: return 'bg-gradient-to-r from-orange-400 to-orange-500';
            default: return 'bg-gradient-to-r from-cyan-200 to-cyan-300';
        }
    };

    const getRankIcon = (rank: number) => {
        switch (rank) {
            case 1: return '🥇';
            case 2: return '🥈';
            case 3: return '🥉';
            default: return '🏅';
        }
    };

    const handleRegionSelect = (regionId: string) => {
        setSelectedRegion(regionId);
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            {/* Header */}
            <div className="flex items-center mb-8">
                <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center mr-4">
                    <span className="text-2xl">🏆</span>
                </div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
                    Regional Leaderboard
                </h1>
            </div>

            {/* Region Selection */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-cyan-200/50"
            >
                <h2 className="text-2xl font-bold text-cyan-800 mb-4">Select Your Region</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    {regions.map((region) => (
                        <motion.button
                            key={region.id}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleRegionSelect(region.id)}
                            className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                                selectedRegion === region.id
                                    ? `border-cyan-400 bg-gradient-to-r ${region.color} text-white shadow-lg`
                                    : 'border-gray-200 bg-white hover:border-cyan-300 hover:shadow-md'
                            }`}
                        >
                            <div className="font-semibold text-sm">{region.name}</div>
                        </motion.button>
                    ))}
                </div>
            </motion.div>

            {/* Loading State */}
            {loading && (
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-8"
                >
                    <div className="text-cyan-600">Loading region data...</div>
                </motion.div>
            )}

            {/* Region Statistics */}
            {regionStats && !loading && (
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-r from-cyan-50 to-blue-50 p-6 rounded-xl border border-cyan-200/50"
                >
                    <h3 className="text-xl font-bold text-cyan-800 mb-4">
                        📊 {regionStats.regionName} Statistics
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-cyan-600">{regionStats.totalUsers}</div>
                            <div className="text-sm text-cyan-700">Total Users</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-orange-600">{regionStats.avgWaterUsage}L</div>
                            <div className="text-sm text-orange-700">Avg Daily Usage</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-blue-600">{regionStats.totalWaterUsage}L</div>
                            <div className="text-sm text-blue-700">Total Usage (30 days)</div>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Leaderboard */}
            {selectedRegion && leaderboardData.length > 0 && !loading && (
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-cyan-200/50"
                >
                    <h3 className="text-2xl font-bold text-cyan-800 mb-6">
                        🏅 {regions.find(r => r.id === selectedRegion)?.name} Leaderboard
                    </h3>
                    
                    <div className="space-y-4">
                        {leaderboardData.map((user, index) => (
                            <motion.div 
                                key={user.rank} 
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="p-6 rounded-xl border-2 transition-all duration-300 bg-white border-gray-100 hover:border-cyan-200 hover:shadow-md"
                            >
                                <div className="flex items-center justify-between">
                                    {/* Rank and User Info */}
                                    <div className="flex items-center space-x-4">
                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getRankColor(user.rank)}`}>
                                            <span className="text-lg font-bold text-white">{getRankIcon(user.rank)}</span>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <span className="text-2xl">{user.avatar}</span>
                                            <div>
                                                <p className="text-lg font-bold text-cyan-800">{user.name}</p>
                                                <p className="text-sm text-cyan-600">{user.region} Region</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Stats */}
                                    <div className="flex items-center space-x-6">
                                        <div className="text-center">
                                            <div className="text-2xl font-bold text-orange-600">{user.totalUsage}L</div>
                                            <div className="text-sm text-orange-700">Total (30 days)</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-2xl font-bold text-cyan-600">{user.avgDailyUsage}L</div>
                                            <div className="text-sm text-cyan-700">Daily Average</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Conservation Score */}
                                <div className="mt-4">
                                    <div className="flex justify-between text-sm text-cyan-700 mb-2">
                                        <span>Water Conservation Score</span>
                                        <span>{user.rank === 1 ? '🥇 Best' : user.rank === 2 ? '🥈 Good' : user.rank === 3 ? '🥉 Fair' : 'Keep Going!'}</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-3">
                                        <motion.div 
                                            className="bg-gradient-to-r from-cyan-500 to-blue-600 h-3 rounded-full"
                                            initial={{ width: 0 }}
                                            animate={{ width: `${Math.max(10, (1 - (user.rank - 1) / leaderboardData.length) * 100)}%` }}
                                            transition={{ delay: index * 0.1 + 0.3, duration: 0.8 }}
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            )}

            {/* Encouragement Message */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-gradient-to-r from-cyan-50 to-blue-50 p-6 rounded-xl border border-cyan-200/50 text-center"
            >
                <p className="text-lg text-cyan-700 mb-2">
                    🌊 Every drop saved makes a difference for our planet!
                </p>
                <p className="text-cyan-600">
                    {selectedRegion 
                        ? `Keep up the great work in the ${regions.find(r => r.id === selectedRegion)?.name}!`
                        : 'Select your region to see how you rank among your neighbors!'
                    }
                </p>
                <button
                    onClick={() => setShowLoginPopup(true)}
                    className="mt-4 px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                    Join the Leaderboard
                </button>
            </motion.div>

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
                                <span className="text-2xl">🔒</span>
                            </div>
                            <h3 className="text-lg font-bold text-cyan-800 mb-2">Login Required</h3>
                            <p className="text-cyan-600 mb-4 text-sm">
                                Please log in to join the leaderboard and track your progress.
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