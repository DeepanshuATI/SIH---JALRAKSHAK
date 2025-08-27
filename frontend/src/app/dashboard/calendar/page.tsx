'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { jsonServerService } from '@/services/jsonServerApi';
import { useRouter } from 'next/navigation';

type WaterUsage = {
  id: string;
  waterUsed: number;
  date: string;
};

type DailyTotals = {
  [key: string]: number;
};

export default function CalendarPage() {
  const router = useRouter();
  const [dailyTotals, setDailyTotals] = useState<DailyTotals>({});
  const [maxForScale, setMaxForScale] = useState(0);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedDayUsages, setSelectedDayUsages] = useState<WaterUsage[]>([]);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [allUsages, setAllUsages] = useState<WaterUsage[]>([]);
  const [showLoginPopup, setShowLoginPopup] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWaterUsageData();
  }, []);

  const fetchWaterUsageData = async () => {
    try {
      setLoading(true);
      // For demo purposes, we'll use a mock user ID
      // In a real app, this would come from authentication
      const mockUserId = 1;
      
      const response = await jsonServerService.getUserWaterUsage(mockUserId);
      const usages = response.data || [];
      
      // Transform the data to match our expected format
      const transformedUsages: WaterUsage[] = usages.map((usage: any) => ({
        id: usage.id.toString(),
        waterUsed: usage.waterUsed,
        date: usage.date
      }));
      
      setAllUsages(transformedUsages);
      
      // Calculate daily totals
      const totals: DailyTotals = {};
      for (const usage of transformedUsages) {
        const d = new Date(usage.date);
        if (isNaN(d.getTime())) continue;
        const key = d.toISOString().slice(0, 10);
        totals[key] = (totals[key] || 0) + usage.waterUsed;
      }
      
      setDailyTotals(totals);
      const maxVal = Object.values(totals).reduce((m, v) => (v > m ? v : m), 0);
      setMaxForScale(maxVal);
    } catch (error) {
      console.error('Error fetching water usage data:', error);
      // Fallback to mock data if server is not available
      const mockUsages: WaterUsage[] = [
        { id: '1', waterUsed: 9, date: '2024-12-01' },
        { id: '2', waterUsed: 12, date: '2024-12-02' },
        { id: '3', waterUsed: 15, date: '2024-12-03' },
        { id: '4', waterUsed: 18, date: '2024-12-04' },
        { id: '5', waterUsed: 19, date: '2024-12-05' },
      ];
      
      setAllUsages(mockUsages);
      const totals: DailyTotals = {};
      for (const usage of mockUsages) {
        const d = new Date(usage.date);
        if (isNaN(d.getTime())) continue;
        const key = d.toISOString().slice(0, 10);
        totals[key] = (totals[key] || 0) + usage.waterUsed;
      }
      
      setDailyTotals(totals);
      const maxVal = Object.values(totals).reduce((m, v) => (v > m ? v : m), 0);
      setMaxForScale(maxVal);
    } finally {
      setLoading(false);
    }
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const goToCurrentMonth = () => {
    setCurrentDate(new Date());
  };

  const openDayPopup = (date: Date) => {
    const dateKey = date.toISOString().slice(0, 10);
    const dayUsages = allUsages.filter(usage => {
      const usageDate = new Date(usage.date).toISOString().slice(0, 10);
      return usageDate === dateKey;
    });
    
    setSelectedDate(date);
    setSelectedDayUsages(dayUsages);
    setIsPopupOpen(true);
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    return { daysInMonth, startingDayOfWeek };
  };

  const getDayUsage = (day: number) => {
    const dateKey = new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toISOString().slice(0, 10);
    return dailyTotals[dateKey] || 0;
  };

  const getUsageColor = (usage: number) => {
    if (usage === 0) return 'bg-gray-100';
    const percentage = (usage / maxForScale) * 100;
    if (percentage < 30) return 'bg-green-200';
    if (percentage < 60) return 'bg-yellow-200';
    if (percentage < 80) return 'bg-orange-200';
    return 'bg-red-200';
  };

  const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl text-cyan-600 mb-4">Loading Calendar...</div>
          <div className="text-gray-500">Fetching your water usage data</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-100">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent mb-4">
            Water Usage Calendar
          </h1>
          <p className="text-lg text-cyan-700">
            Track your daily water consumption and identify patterns
          </p>
        </motion.div>

        {/* Month Navigation */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-cyan-200/50 p-6 mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-2 hover:bg-cyan-100 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            
            <div className="text-center">
              <h2 className="text-2xl font-bold text-cyan-800">
                {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </h2>
              <button
                onClick={goToCurrentMonth}
                className="text-sm text-cyan-600 hover:text-cyan-700 underline"
              >
                Go to current month
              </button>
            </div>
            
            <button
              onClick={() => navigateMonth('next')}
              className="p-2 hover:bg-cyan-100 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Day Headers */}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center py-2">
                <div className="text-sm font-semibold text-cyan-700">{day}</div>
              </div>
            ))}
            
            {/* Empty cells for days before month starts */}
            {Array.from({ length: startingDayOfWeek }).map((_, index) => (
              <div key={`empty-${index}`} className="h-20"></div>
            ))}
            
            {/* Calendar Days */}
            {Array.from({ length: daysInMonth }).map((_, index) => {
              const day = index + 1;
              const usage = getDayUsage(day);
              const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
              const isToday = date.toDateString() === new Date().toDateString();
              
              return (
                <motion.button
                  key={day}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: (index + startingDayOfWeek) * 0.02 }}
                  onClick={() => openDayPopup(date)}
                  className={`h-20 p-2 rounded-lg border-2 transition-all duration-200 hover:scale-105 ${
                    isToday 
                      ? 'border-cyan-400 bg-cyan-50' 
                      : 'border-gray-200 hover:border-cyan-300'
                  } ${getUsageColor(usage)}`}
                >
                  <div className="text-left">
                    <div className={`text-sm font-medium ${isToday ? 'text-cyan-800' : 'text-gray-700'}`}>
                      {day}
                    </div>
                    {usage > 0 && (
                      <div className="text-xs text-gray-600 mt-1">
                        {usage}L
                      </div>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Usage Legend */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-cyan-200/50 p-6 mb-8"
        >
          <h3 className="text-lg font-semibold text-cyan-800 mb-4">Usage Legend</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-gray-100 rounded"></div>
              <span className="text-sm text-gray-600">No usage</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-green-200 rounded"></div>
              <span className="text-sm text-gray-600">Low usage</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-yellow-200 rounded"></div>
              <span className="text-sm text-gray-600">Medium usage</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-orange-200 rounded"></div>
              <span className="text-sm text-gray-600">High usage</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-red-200 rounded"></div>
              <span className="text-sm text-gray-600">Very high usage</span>
            </div>
          </div>
        </motion.div>

        {/* Day Details Popup */}
        {isPopupOpen && selectedDate && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl p-6 shadow-2xl border border-cyan-200 max-w-md w-full mx-4"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-cyan-800">
                  {selectedDate.toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </h3>
                <button
                  onClick={() => setIsPopupOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              {selectedDayUsages.length > 0 ? (
                <div>
                  <div className="mb-4">
                    <div className="text-2xl font-bold text-cyan-600">
                      {selectedDayUsages.reduce((sum, usage) => sum + usage.waterUsed, 0)}L
                    </div>
                    <div className="text-sm text-gray-600">Total water used today</div>
                  </div>
                  
                  <div className="space-y-2">
                    {selectedDayUsages.map(usage => (
                      <div key={usage.id} className="flex items-center justify-between p-3 bg-cyan-50 rounded-lg">
                        <span className="text-cyan-800">Water Usage</span>
                        <span className="font-semibold text-cyan-700">{usage.waterUsed}L</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">💧</div>
                  <div className="text-lg font-medium text-gray-600 mb-2">No water usage recorded</div>
                  <div className="text-sm text-gray-500">Great job conserving water today!</div>
                </div>
              )}
            </motion.div>
          </div>
        )}

        {/* Login Prompt */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-xl border border-cyan-200/50 p-6 text-center"
        >
          <p className="text-lg text-cyan-700 mb-2">
            🌊 Want to track your own water usage?
          </p>
          <p className="text-cyan-600 mb-4">
            Login to start recording your daily water consumption and see your progress over time.
          </p>
          <button
            onClick={() => setShowLoginPopup(true)}
            className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            Start Tracking
          </button>
        </motion.div>

        {/* Login Popup */}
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
                  Please log in to start tracking your water usage and view your personalized calendar.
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
      </div>
    </div>
  );
}


