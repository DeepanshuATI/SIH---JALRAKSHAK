'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { waterAPI } from '@/services/api';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

type DailyTotals = Record<string, number>;
type WaterUsage = {
  _id: string;
  amountLiters: number;
  notes?: string;
  date: string;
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

  useEffect(() => {
    let mounted = true;
    waterAPI
      .getUsages()
      .then((res) => {
        const list = res.data?.usages || [];
        setAllUsages(list);
        const totals: DailyTotals = {};
        for (const u of list) {
          const d = new Date(u.date);
          if (isNaN(d.getTime())) continue;
          const key = d.toISOString().slice(0, 10);
          totals[key] = (totals[key] || 0) + Number(u.amountLiters || 0);
        }
        if (!mounted) return;
        setDailyTotals(totals);
        const maxVal = Object.values(totals).reduce((m, v) => (v > m ? v : m), 0);
        setMaxForScale(maxVal);
      })
      .catch(() => {
        if (!mounted) return;
        setDailyTotals({});
        setMaxForScale(0);
        setAllUsages([]);
      });
    return () => {
      mounted = false;
    };
  }, []);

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
    const dayUsages = allUsages.filter(u => {
      const usageDate = new Date(u.date);
      return usageDate.toISOString().slice(0, 10) === dateKey;
    });
    
    setSelectedDate(date);
    setSelectedDayUsages(dayUsages);
    setIsPopupOpen(true);
  };

  const closePopup = () => {
    setIsPopupOpen(false);
    setSelectedDate(null);
    setSelectedDayUsages([]);
  };

  // Build month grid for selected month
  const { monthGrid, monthLabel } = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const firstWeekday = firstOfMonth.getDay(); // 0=Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: { date: Date | null; key: string | null }[] = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ date: null, key: null });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(year, month, day);
      cells.push({ date: d, key: d.toISOString().slice(0, 10) });
    }

    // Pad to complete weeks
    while (cells.length % 7 !== 0) {
      cells.push({ date: null, key: null });
    }

    return {
      monthGrid: cells,
      monthLabel: currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    };
  }, [currentDate, dailyTotals]);

  const getUsageColor = (val: number) => {
    if (val === 0) return 'bg-slate-700/50';
    const intensity = Math.min(0.9, val / maxForScale);
    return `bg-gradient-to-br from-cyan-${Math.max(3, Math.floor(intensity * 9))}00 to-blue-${Math.max(3, Math.floor(intensity * 9))}00`;
  };

  const isToday = (date: Date | null) => {
    if (!date) return false;
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-cyan-100 p-6">
      {/* Animated Water Wave Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-cyan-300/20 to-blue-300/20 rounded-full animate-pulse"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-gradient-to-r from-blue-300/20 to-cyan-300/20 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-20 left-1/4 w-20 h-20 bg-gradient-to-r from-cyan-200/20 to-blue-200/20 rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <svg className="w-16 h-16 text-cyan-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3.17 2.76A1 1 0 014.28 2h11.44a1 1 0 01.748 1.64L14.25 8l3.02 4.36A1 1 0 0116.72 14H5.28a1 1 0 01-.748-1.64L8.75 8 5.73 3.64A1 1 0 013.17 2.76z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-cyan-600 via-blue-600 to-cyan-700 bg-clip-text text-transparent mb-4">
            Water Usage Calendar
          </h1>
          <p className="text-xl text-slate-600 font-medium">
            Track your daily water consumption patterns
          </p>
          <button
            onClick={() => setShowLoginPopup(true)}
            className="mt-4 px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            Add Your Usage
          </button>
        </div>

        {/* Calendar Card */}
        <div className="bg-gradient-to-br from-slate-800/95 via-slate-700/90 to-slate-800/95 rounded-3xl p-8 border-2 border-cyan-300/60 shadow-2xl relative overflow-hidden">
          {/* Inner Water Ripple Effects */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-20"></div>
          
          {/* Legend */}
          <div className="mb-6 flex items-center justify-center gap-6">
            <div className="bg-gradient-to-r from-cyan-900/20 to-blue-900/20 rounded-2xl p-4 border border-cyan-300/30">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 bg-slate-700/50 rounded-md border"></div>
                  <span className="text-cyan-200 text-sm">Less Usage</span>
                  <svg className="w-4 h-4 text-cyan-300" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3.17 2.76A1 1 0 014.28 2h11.44a1 1 0 01.748 1.64L14.25 8l3.02 4.36A1 1 0 0116.72 14H5.28a1 1 0 01-.748-1.64L8.75 8 5.73 3.64A1 1 0 013.17 2.76z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 bg-gradient-to-br from-cyan-900 to-blue-900 rounded-md border"></div>
                  <span className="text-cyan-200 text-sm">More Usage</span>
                  <svg className="w-4 h-4 text-cyan-300" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3.17 2.76A1 1 0 014.28 2h11.44a1 1 0 01.748 1.64L14.25 8l3.02 4.36A1 1 0 0116.72 14H5.28a1 1 0 01-.748-1.64L8.75 8 5.73 3.64A1 1 0 013.17 2.76z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Calendar Grid Container */}
          <div className="bg-gradient-to-br from-slate-700/90 via-slate-600/80 to-slate-700/90 p-8 rounded-2xl border-2 border-cyan-300/20 relative overflow-hidden">
            {/* Subtle Water Pattern Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-30"></div>
            
            {/* Navigation */}
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={() => navigateMonth('prev')}
                className="p-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white border border-cyan-300/40 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              
              <h2 className="text-2xl font-bold text-cyan-200">{monthLabel}</h2>
              
              <button
                onClick={() => navigateMonth('next')}
                className="p-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white border border-cyan-300/40 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            <button
              onClick={goToCurrentMonth}
              className="w-full mb-6 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold shadow-lg hover:shadow-xl border border-cyan-300/40 transition-all duration-300 flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Today
            </button>

            {/* Calendar Headers */}
            <div className="grid grid-cols-7 gap-2 mb-4">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="pb-3 px-2 py-1 rounded-lg bg-gradient-to-r from-cyan-900/30 to-blue-900/30 border border-cyan-300/20">
                  <div className="text-center text-cyan-200 font-semibold">{day}</div>
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-2">
              {monthGrid.map((cell, index) => {
                if (!cell.date) {
                  return (
                    <div key={index} className="h-14 rounded-xl"></div>
                  );
                }

                const dateKey = cell.key!;
                const val = dailyTotals[dateKey] || 0;
                const today = isToday(cell.date);

                return (
                  <button
                    key={index}
                    onClick={() => cell.date && openDayPopup(cell.date)}
                    className={`h-14 rounded-xl transition-all duration-300 relative group ${
                      today 
                        ? 'shadow-lg shadow-yellow-400/30 border-2 border-yellow-400/60' 
                        : 'border border-cyan-300/20 hover:border-cyan-300/40'
                    } ${getUsageColor(val)} hover:scale-105 hover:shadow-lg`}
                  >
                    <div className="flex items-center justify-center h-full">
                      <span className="text-base font-semibold text-white">
                        {cell.date.getDate()}
                      </span>
                    </div>
                    
                    {/* Water Drop Icon for Days with Usage */}
                    {val > 0 && (
                      <svg className="absolute bottom-1 right-1 w-3 h-3 text-cyan-200 opacity-70" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M3.17 2.76A1 1 0 014.28 2h11.44a1 1 0 01.748 1.64L14.25 8l3.02 4.36A1 1 0 0116.72 14H5.28a1 1 0 01-.748-1.64L8.75 8 5.73 3.64A1 1 0 013.17 2.76z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Day Usage Popup */}
      {isPopupOpen && selectedDate && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="bg-gradient-to-br from-white via-cyan-50 to-blue-50 rounded-3xl p-8 max-w-md w-full shadow-2xl border-2 border-cyan-300/40 relative overflow-hidden"
          >
            {/* Water-themed background pattern */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-20"></div>
            
            {/* Header */}
            <div className="bg-gradient-to-r from-cyan-500 to-blue-600 rounded-t-3xl -m-8 mb-6 p-6 relative">
              <button
                onClick={closePopup}
                className="absolute top-4 right-4 text-white hover:text-cyan-200 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <h3 className="text-2xl font-bold text-white text-center">
                {selectedDate.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </h3>
            </div>

            {/* Content */}
            <div className="relative z-10">
              {selectedDayUsages.length > 0 ? (
                <div className="space-y-4">
                  <div className="text-center mb-4">
                    <div className="text-3xl font-bold text-cyan-700">
                      {selectedDayUsages.reduce((sum, usage) => sum + usage.amountLiters, 0)}L
                    </div>
                    <div className="text-cyan-600">Total Water Used</div>
                  </div>
                  
                  <div className="space-y-3">
                    {selectedDayUsages.map((usage, index) => (
                      <div key={usage._id} className="bg-white/60 rounded-xl p-4 border border-cyan-200/40">
                        <div className="flex justify-between items-center">
                          <div className="text-cyan-800 font-semibold">
                            Entry {index + 1}
                          </div>
                          <div className="text-2xl font-bold text-cyan-600">
                            {usage.amountLiters}L
                          </div>
                        </div>
                        {usage.notes && (
                          <div className="text-sm text-cyan-600 mt-2 italic">
                            "{usage.notes}"
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">💧</div>
                  <div className="text-xl font-semibold text-cyan-700 mb-2">No Water Usage</div>
                  <div className="text-cyan-600">Great job conserving water on this day!</div>
                </div>
              )}
            </div>

            {/* Close Button Section */}
            <div className="p-6 pt-0 rounded-b-3xl">
              <button
                onClick={closePopup}
                className="w-full py-3 px-6 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}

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
                Please log in to add your water usage and track your consumption.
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
  );
}


