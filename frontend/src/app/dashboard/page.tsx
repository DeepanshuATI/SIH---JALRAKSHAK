// app/dashboard/page.js
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { waterAPI } from '../../services/api';
import { useRouter } from 'next/navigation';

// Mock data generator for the live chart (1s cadence with realistic gaps)
const generateMockData = () => {
  const data: { time: string; flow: number }[] = [];
  const now = new Date();
  let flowing = Math.random() > 0.3;
  for (let i = 30; i >= 0; i--) {
    const t = new Date(now.getTime() - i * 1000);
    if (Math.random() < 0.08) {
      flowing = !flowing;
    }
    const base = flowing ? 2.5 + Math.sin(t.getTime() / 15000) * 1.5 : 0;
    const noise = flowing ? (Math.random() - 0.5) * 0.6 : 0;
    const flow = Math.max(0, parseFloat((base + noise).toFixed(2)));
    data.push({ time: t.toLocaleTimeString(), flow });
  }
  return data;
};

// A reusable card component for stats
interface StatCardProps {
  title: string;
  value: string | number; // value can be a string OR a number
  unit: string;
  icon?: string;
  onClick?: () => void;
}

const StatCard = ({ title, value, unit, icon, onClick }: StatCardProps) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
    className={`bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-cyan-200/50 hover:shadow-xl transition-all duration-300 ${onClick ? 'cursor-pointer hover:border-cyan-400' : ''}`}
    onClick={onClick}
    role={onClick ? 'button' : undefined}
  >
    <div className="flex items-center justify-between">
      <div>
        <h3 className="text-cyan-700 text-md font-medium mb-2">{title}</h3>
        <p className="text-3xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
          {value} <span className="text-lg font-normal text-cyan-600">{unit}</span>
        </p>
      </div>
      {icon && (
        <div className="text-4xl text-cyan-400">
          {icon}
        </div>
      )}
    </div>
  </motion.div>
);

export default function DashboardHome() {
  const router = useRouter();
  const [data, setData] = useState(generateMockData());
  const [stats, setStats] = useState({
    totalLiters: 0,
    entries: 0,
    todayUsage: 0
  });
  const [isFlowing, setIsFlowing] = useState(Math.random() > 0.3);
  const [lastTick, setLastTick] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check authentication status
  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setIsAuthenticated(false);
        setLoading(false);
        return;
      }
      setIsAuthenticated(true);
    };

    checkAuth();
  }, []);

  // Fetch real data from backend only if authenticated
  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        const today = new Date().toISOString().split('T')[0];
        const [statsResponse, usagesResponse] = await Promise.all([
          waterAPI.getStats({ from: today }),
          waterAPI.getUsages(),
        ]);

        const todayUsages = usagesResponse.data?.usages?.filter((usage: any) => {
          const usageDate = new Date(usage.date).toISOString().split('T')[0];
          return usageDate === today;
        }) || [];

        const todayTotal = todayUsages.reduce((sum: number, usage: any) => sum + usage.amountLiters, 0);

        setStats({
          totalLiters: statsResponse.data?.totalLiters || 0,
          entries: statsResponse.data?.entries || 0,
          todayUsage: todayTotal
        });
      } catch (err: any) {
        console.error('Error fetching data:', err);
        // Fallback to mock values so dashboard still renders
        const fallback = {
          totalLiters: 125,
          entries: 8,
          todayUsage: 18,
        };
        setStats(fallback);
        setError('');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated]);

  // Live chart updates: 1s cadence, realistic gaps, and accumulate today's usage
  useEffect(() => {
    if (!isAuthenticated) return;

    const interval = setInterval(() => {
      const now = Date.now();
      // Maybe toggle flow state to simulate gaps
      setIsFlowing(prev => (Math.random() < 0.06 ? !prev : prev));

      setData(currentData => {
        const flowing = isFlowing;
        const base = flowing ? 2.5 + Math.sin(now / 15000) * 1.5 : 0;
        const noise = flowing ? (Math.random() - 0.5) * 0.6 : 0;
        const flow = Math.max(0, parseFloat((base + noise).toFixed(2)));

        setStats(s => {
          const last = lastTick ?? now;
          const deltaMinutes = (now - last) / 60000;
          const added = flow * deltaMinutes;
          setLastTick(now);
          return { ...s, todayUsage: parseFloat((s.todayUsage + added).toFixed(2)) };
        });

        const newPoint = { time: new Date(now).toLocaleTimeString(), flow };
        return [...currentData.slice(1), newPoint];
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isAuthenticated, isFlowing, lastTick]);

  // Show login prompt if not authenticated
  if (!isAuthenticated) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center justify-center h-96"
      >
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">🔒</span>
          </div>
          <h2 className="text-2xl font-bold text-cyan-800 mb-4">Authentication Required</h2>
          <p className="text-cyan-600 mb-6 max-w-md">
            Please log in to view your water usage dashboard and statistics.
          </p>
          <div className="space-x-4">
            <button
              onClick={() => router.push('/login')}
              className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              Login
            </button>
            <button
              onClick={() => router.push('/signup')}
              className="px-6 py-3 bg-white text-cyan-600 font-semibold rounded-lg border-2 border-cyan-600 hover:bg-cyan-50 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              Sign Up
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-cyan-600 text-xl">Loading dashboard data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-600 text-xl">Error: {error}</div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center mb-8">
        <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center mr-4">
          <span className="text-2xl">🌊</span>
        </div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
          Real-time Dashboard
        </h1>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Current Flow Rate" value={data[data.length - 1].flow} unit="L/min" icon="💧" />
        <StatCard title="Usage Today" value={stats.todayUsage.toFixed(2)} unit="Liters" icon="📊" />
        <StatCard title="Total Entries" value={stats.entries} unit="Records" icon="📈" onClick={() => window.open('/dashboard/entries', '_blank')} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-cyan-200/50 h-96"
      >
        <div className="flex items-center mb-6">
          <span className="text-2xl mr-3">📈</span>
          <h2 className="text-xl font-semibold text-cyan-700">Live Water Usage</h2>
        </div>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#0891b2" strokeOpacity={0.3} />
            <XAxis dataKey="time" stroke="#0891b2" />
            <YAxis stroke="#0891b2" />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.9)', 
                border: '1px solid #0891b2',
                borderRadius: '8px',
                backdropFilter: 'blur(10px)'
              }}
            />
            <Line 
              type="monotone" 
              dataKey="flow" 
              stroke="#0891b2" 
              strokeWidth={3} 
              dot={{ fill: '#0891b2', strokeWidth: 2, r: 4 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>
    </motion.div>
  );
}