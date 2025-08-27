'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FaUsers, 
  FaTint, 
  FaChartLine, 
  FaExclamationTriangle,
  FaCalendarAlt,
  FaShieldAlt,
  FaSignOutAlt,
  FaMapMarkerAlt,
  FaTrophy,
  FaUser,
  FaMedal,
  FaChevronUp,
  FaChevronDown
} from 'react-icons/fa';
import { useRouter } from 'next/navigation';

// Region data exactly matching the leaderboard
const regions = [
  { 
    id: 'nainital', 
    name: 'Nainital', 
    color: 'from-blue-500 to-cyan-600', 
    users: 5, 
    waterUsage: 2847,
    topUsers: [
      { rank: 1, name: 'EcoWarrior', saved: 520, usage: 80, region: 'Nainital', avatar: '🌿' },
      { rank: 2, name: 'Jane D.', saved: 480, usage: 120, region: 'Nainital', avatar: '💧' },
      { rank: 3, name: 'HydroHero', saved: 450, usage: 150, region: 'Nainital', avatar: '🌊' },
      { rank: 4, name: 'WaterSaver', saved: 420, usage: 180, region: 'Nainital', avatar: '🌱' },
      { rank: 5, name: 'GreenLeader', saved: 410, usage: 190, region: 'Nainital', avatar: '🌿' }
    ]
  },
  { 
    id: 'bareilly', 
    name: 'Bareilly', 
    color: 'from-green-500 to-emerald-600', 
    users: 5, 
    waterUsage: 2650,
    topUsers: [
      { rank: 1, name: 'GreenThumb', saved: 490, usage: 110, region: 'Bareilly', avatar: '🌺' },
      { rank: 2, name: 'EcoChampion', saved: 460, usage: 140, region: 'Bareilly', avatar: '🌍' },
      { rank: 3, name: 'WaterWise', saved: 410, usage: 190, region: 'Bareilly', avatar: '💎' },
      { rank: 4, name: 'ConservePro', saved: 380, usage: 220, region: 'Bareilly', avatar: '🔋' },
      { rank: 5, name: 'EcoMaster', saved: 350, usage: 250, region: 'Bareilly', avatar: '🌱' }
    ]
  },
  { 
    id: 'khatima', 
    name: 'Khatima', 
    color: 'from-orange-500 to-red-600', 
    users: 5, 
    waterUsage: 1890,
    topUsers: [
      { rank: 1, name: 'SunRise', saved: 510, usage: 90, region: 'Khatima', avatar: '🌅' },
      { rank: 2, name: 'EcoMaster', saved: 410, usage: 190, region: 'Khatima', avatar: '🎯' },
      { rank: 3, name: 'WaterGuard', saved: 390, usage: 210, region: 'Khatima', avatar: '🛡️' },
      { rank: 4, name: 'GreenLeader', saved: 360, usage: 240, region: 'Khatima', avatar: '🌿' },
      { rank: 5, name: 'NatureLover', saved: 330, usage: 270, region: 'Khatima', avatar: '🌲' }
    ]
  },
  { 
    id: 'rudrapur', 
    name: 'Rudrapur', 
    color: 'from-purple-500 to-indigo-600', 
    users: 5, 
    waterUsage: 2450,
    topUsers: [
      { rank: 1, name: 'OceanKeeper', saved: 530, usage: 70, region: 'Rudrapur', avatar: '🌊' },
      { rank: 2, name: 'WaveRider', saved: 470, usage: 130, region: 'Rudrapur', avatar: '🏄' },
      { rank: 3, name: 'CoastGuard', saved: 410, usage: 190, region: 'Rudrapur', avatar: '🏖️' },
      { rank: 4, name: 'MarinePro', saved: 370, usage: 230, region: 'Rudrapur', avatar: '🐋' },
      { rank: 5, name: 'BeachLover', saved: 340, usage: 260, region: 'Rudrapur', avatar: '🏝️' }
    ]
  },
  { 
    id: 'almora', 
    name: 'Almora', 
    color: 'from-teal-500 to-blue-600', 
    users: 5, 
    waterUsage: 3120,
    topUsers: [
      { rank: 1, name: 'CitySaver', saved: 500, usage: 100, region: 'Almora', avatar: '🌿' },
      { rank: 2, name: 'UrbanEco', saved: 460, usage: 140, region: 'Almora', avatar: '🌆' },
      { rank: 3, name: 'MetroGreen', saved: 430, usage: 170, region: 'Almora', avatar: '🚇' },
      { rank: 4, name: 'DowntownPro', saved: 410, usage: 190, region: 'Almora', avatar: '🏢' },
      { rank: 5, name: 'CityGuard', saved: 380, usage: 220, region: 'Almora', avatar: '🏗️' }
    ]
  },
];

// All users from leaderboard data (25 total users)
const allUsers = [
  // Nainital users
  { id: 1, name: 'EcoWarrior', region: 'Nainital', saved: 520, usage: 80, rank: 1, avatar: '🌿' },
  { id: 2, name: 'Jane D.', region: 'Nainital', saved: 480, usage: 120, rank: 2, avatar: '💧' },
  { id: 3, name: 'HydroHero', region: 'Nainital', saved: 450, usage: 150, rank: 3, avatar: '🌊' },
  { id: 4, name: 'WaterSaver', region: 'Nainital', saved: 420, usage: 180, rank: 4, avatar: '🌱' },
  { id: 5, name: 'GreenLeader', region: 'Nainital', saved: 410, usage: 190, rank: 5, avatar: '🌿' },
  
  // Bareilly users
  { id: 6, name: 'GreenThumb', region: 'Bareilly', saved: 490, usage: 110, rank: 1, avatar: '🌺' },
  { id: 7, name: 'EcoChampion', region: 'Bareilly', saved: 460, usage: 140, rank: 2, avatar: '🌍' },
  { id: 8, name: 'WaterWise', region: 'Bareilly', saved: 410, usage: 190, rank: 3, avatar: '💎' },
  { id: 9, name: 'ConservePro', region: 'Bareilly', saved: 380, usage: 220, rank: 4, avatar: '🔋' },
  { id: 10, name: 'EcoMaster', region: 'Bareilly', saved: 350, usage: 250, rank: 5, avatar: '🌱' },
  
  // Khatima users
  { id: 11, name: 'SunRise', region: 'Khatima', saved: 510, usage: 90, rank: 1, avatar: '🌅' },
  { id: 12, name: 'EcoMaster', region: 'Khatima', saved: 410, usage: 190, rank: 2, avatar: '🎯' },
  { id: 13, name: 'WaterGuard', region: 'Khatima', saved: 390, usage: 210, rank: 3, avatar: '🛡️' },
  { id: 14, name: 'GreenLeader', region: 'Khatima', saved: 360, usage: 240, rank: 4, avatar: '🌿' },
  { id: 15, name: 'NatureLover', region: 'Khatima', saved: 330, usage: 270, rank: 5, avatar: '🌲' },
  
  // Rudrapur users
  { id: 16, name: 'OceanKeeper', region: 'Rudrapur', saved: 530, usage: 70, rank: 1, avatar: '🌊' },
  { id: 17, name: 'WaveRider', region: 'Rudrapur', saved: 470, usage: 130, rank: 2, avatar: '🏄' },
  { id: 18, name: 'CoastGuard', region: 'Rudrapur', saved: 410, usage: 190, rank: 3, avatar: '🏖️' },
  { id: 19, name: 'MarinePro', region: 'Rudrapur', saved: 370, usage: 230, rank: 4, avatar: '🐋' },
  { id: 20, name: 'BeachLover', region: 'Rudrapur', saved: 340, usage: 260, rank: 5, avatar: '🏝️' },
  
  // Almora users
  { id: 21, name: 'CitySaver', region: 'Almora', saved: 500, usage: 100, rank: 1, avatar: '🌿' },
  { id: 22, name: 'UrbanEco', region: 'Almora', saved: 460, usage: 140, rank: 2, avatar: '🌆' },
  { id: 23, name: 'MetroGreen', region: 'Almora', saved: 430, usage: 170, rank: 3, avatar: '🚇' },
  { id: 24, name: 'DowntownPro', region: 'Almora', saved: 410, usage: 190, rank: 4, avatar: '🏢' },
  { id: 25, name: 'CityGuard', region: 'Almora', saved: 380, usage: 220, rank: 5, avatar: '🏗️' }
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [adminInfo, setAdminInfo] = useState<any>(null);
  const [expandedRegions, setExpandedRegions] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Check if admin is authenticated
    const adminToken = localStorage.getItem('adminToken');
    const adminData = localStorage.getItem('adminData');
    
    if (!adminToken || !adminData) {
      router.push('/admin/login');
      return;
    }
    
    // Get admin info from localStorage
    if (adminData) {
      setAdminInfo(JSON.parse(adminData));
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    router.push('/admin/login');
  };

  const toggleRegion = (regionId: string) => {
    setExpandedRegions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(regionId)) {
        newSet.delete(regionId);
      } else {
        newSet.add(regionId);
      }
      return newSet;
    });
  };

  // Calculate total system stats
  const totalSystemUsers = allUsers.length; // 25 users
  const totalSystemWaterUsage = regions.reduce((sum, region) => sum + region.waterUsage, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
            <p className="text-gray-600">Welcome back, {adminInfo?.username || 'Admin'}</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-blue-50 px-3 py-2 rounded-lg">
              <FaShieldAlt className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-800">Admin</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <FaSignOutAlt className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <div className="space-y-6">
          {/* System Overview Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Users</p>
                  <p className="text-3xl font-bold text-gray-900">{totalSystemUsers}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FaUsers className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Water Usage (L)</p>
                  <p className="text-3xl font-bold text-gray-900">{totalSystemWaterUsage}</p>
                </div>
                <div className="w-12 h-12 bg-cyan-100 rounded-lg flex items-center justify-center">
                  <FaTint className="w-6 h-6 text-cyan-600" />
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Regions</p>
                  <p className="text-3xl font-bold text-gray-900">{regions.length}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <FaMapMarkerAlt className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">System Health</p>
                  <p className="text-3xl font-bold text-green-900">Excellent</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <FaChartLine className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Region-wise Users Display */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
          >
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
              <FaUsers className="w-5 h-5 text-blue-600 mr-2" />
              Users by Region
            </h2>
            
            <div className="space-y-4">
              {regions.map((region, regionIndex) => {
                const regionUsers = allUsers.filter(user => 
                  user.region.toLowerCase() === region.name.toLowerCase()
                );
                
                return (
                  <motion.div
                    key={region.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + regionIndex * 0.1 }}
                    className="border border-gray-200 rounded-xl overflow-hidden"
                  >
                    {/* Region Header - Clickable to expand/collapse */}
                    <button
                      onClick={() => toggleRegion(region.id)}
                      className="w-full p-4 bg-gradient-to-r from-blue-50 to-cyan-50 hover:from-blue-100 hover:to-cyan-100 transition-all duration-300 flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${region.color}`}></div>
                        <div className="text-left">
                          <div className="font-semibold text-gray-800 text-lg">{region.name}</div>
                          <div className="text-sm text-gray-600">
                            {regionUsers.length} users • {region.waterUsage}L total water usage
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="text-right">
                          <div className="text-sm text-gray-600">Avg Saved</div>
                          <div className="font-semibold text-green-600">
                            {Math.round(regionUsers.reduce((sum, user) => sum + user.saved, 0) / regionUsers.length)}L
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-600">Avg Usage</div>
                          <div className="font-semibold text-orange-600">
                            {Math.round(regionUsers.reduce((sum, user) => sum + user.usage, 0) / regionUsers.length)}L
                          </div>
                        </div>
                        <div className="ml-4">
                          {expandedRegions.has(region.id) ? (
                            <FaChevronUp className="w-5 h-5 text-gray-600" />
                          ) : (
                            <FaChevronDown className="w-5 h-5 text-gray-600" />
                          )}
                        </div>
                      </div>
                    </button>

                    {/* Expanded Region Content */}
                    {expandedRegions.has(region.id) && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="px-4 pb-4"
                      >
                        <div className="border-t border-gray-200 pt-4">
                          {/* Region Summary Stats */}
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            <div className="text-center p-3 bg-blue-50 rounded-lg">
                              <div className="text-2xl font-bold text-blue-600">{regionUsers.length}</div>
                              <div className="text-sm text-blue-700">Total Users</div>
                            </div>
                            <div className="text-center p-3 bg-green-50 rounded-lg">
                              <div className="text-2xl font-bold text-green-600">
                                {Math.round(regionUsers.reduce((sum, user) => sum + user.saved, 0) / regionUsers.length)}
                              </div>
                              <div className="text-sm text-green-700">Avg Saved (L)</div>
                            </div>
                            <div className="text-center p-3 bg-orange-50 rounded-lg">
                              <div className="text-2xl font-bold text-orange-600">
                                {Math.round(regionUsers.reduce((sum, user) => sum + user.usage, 0) / regionUsers.length)}
                              </div>
                              <div className="text-sm text-orange-700">Avg Usage (L)</div>
                            </div>
                            <div className="text-center p-3 bg-purple-50 rounded-lg">
                              <div className="text-2xl font-bold text-purple-600">
                                {regionUsers.reduce((sum, user) => sum + user.saved, 0)}
                              </div>
                              <div className="text-sm text-purple-700">Total Saved (L)</div>
                            </div>
                          </div>

                          {/* Users List in this Region */}
                          <div className="space-y-3">
                            <h4 className="font-medium text-gray-800 mb-3">Users in {region.name}</h4>
                            {regionUsers.map((user, userIndex) => (
                              <motion.div
                                key={user.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.6 + userIndex * 0.05 }}
                                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
                              >
                                <div className="flex items-center space-x-4">
                                  <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                      {user.rank}
                                    </div>
                                    <span className="text-2xl">{user.avatar}</span>
                                  </div>
                                  <div>
                                    <h3 className="font-semibold text-gray-800">{user.name}</h3>
                                    <p className="text-sm text-gray-600">Rank #{user.rank} in {region.name}</p>
                                  </div>
                                </div>
                                <div className="flex items-center space-x-6">
                                  <div className="text-center">
                                    <div className="text-sm text-gray-600">Water Saved</div>
                                    <div className="font-semibold text-green-600">{user.saved}L</div>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-sm text-gray-600">Water Usage</div>
                                    <div className="font-semibold text-orange-600">{user.usage}L</div>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    {user.rank === 1 && <FaMedal className="w-5 h-5 text-yellow-500" />}
                                    {user.rank === 2 && <FaMedal className="w-5 h-5 text-gray-400" />}
                                    {user.rank === 3 && <FaMedal className="w-5 h-5 text-orange-500" />}
                                  </div>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
          >
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button className="p-4 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors">
                <div className="flex items-center space-x-3">
                  <FaUsers className="w-5 h-5 text-blue-600" />
                  <span className="font-medium text-blue-800">View Users</span>
                </div>
              </button>
              <button className="p-4 bg-green-50 hover:bg-green-100 rounded-lg border border-green-200 transition-colors">
                <div className="flex items-center space-x-3">
                  <FaTint className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-green-800">Water Analytics</span>
                </div>
              </button>
              <button className="p-4 bg-orange-50 hover:bg-orange-100 rounded-lg border border-orange-200 transition-colors">
                <div className="flex items-center space-x-3">
                  <FaExclamationTriangle className="w-5 h-5 text-orange-600" />
                  <span className="font-medium text-orange-800">Manage Complaints</span>
                </div>
              </button>
            </div>
          </motion.div>

          {/* System Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
          >
            <h2 className="text-xl font-semibold text-gray-800 mb-4">System Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-medium text-gray-800 mb-2">Admin Access</h3>
                <p className="text-sm text-gray-600">
                  <strong>Username:</strong> admin<br/>
                  <strong>Role:</strong> Administrator<br/>
                  <strong>Access Level:</strong> Full System Access
                </p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-medium text-gray-800 mb-2">System Status</h3>
                <p className="text-sm text-gray-600">
                  <strong>Backend:</strong> JSON Server on port 5000<br/>
                  <strong>Frontend:</strong> Running on port 3000<br/>
                  <strong>Total Users:</strong> {totalSystemUsers} (from leaderboard)
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
