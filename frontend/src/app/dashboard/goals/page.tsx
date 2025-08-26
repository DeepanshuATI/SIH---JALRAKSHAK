'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { waterAPI } from '../../../services/api';
import { useRouter } from 'next/navigation';

type Goal = {
  id: string;
  name: string;
  targetLitersPerDay: number;
  description?: string;
  active: boolean;
};

const defaultGoals: Goal[] = [
  { id: 'g1', name: 'Reduce shower time', targetLitersPerDay: 80, description: 'Keep showers under 5 minutes', active: true },
  { id: 'g2', name: 'Efficient laundry', targetLitersPerDay: 60, description: 'Run full loads, cold cycles', active: true },
];

export default function GoalsPage() {
  const router = useRouter();
  const [goals, setGoals] = useState<Goal[]>(defaultGoals);
  const [todayUsage, setTodayUsage] = useState(0);
  const [newGoal, setNewGoal] = useState({ name: '', targetLitersPerDay: 50, description: '' });
  const [showLoginPopup, setShowLoginPopup] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem('aqua_goals');
    if (raw) {
      try { setGoals(JSON.parse(raw)); } catch {}
    }
    const fetchToday = async () => {
      const today = new Date().toISOString().split('T')[0];
      try {
        const usages = await waterAPI.getUsages();
        const list = usages.data?.usages || [];
        const todayList = list.filter((u: any) => new Date(u.date).toISOString().split('T')[0] === today);
        const total = todayList.reduce((s: number, u: any) => s + Number(u.amountLiters || 0), 0);
        setTodayUsage(total);
      } catch {}
    };
    fetchToday();
  }, []);

  useEffect(() => {
    localStorage.setItem('aqua_goals', JSON.stringify(goals));
  }, [goals]);

  const overallTarget = useMemo(() => goals.filter(g => g.active).reduce((s, g) => s + g.targetLitersPerDay, 0), [goals]);
  const progressPct = overallTarget > 0 ? Math.min(100, Math.round((todayUsage / overallTarget) * 100)) : 0;

  const addGoal = () => {
    setShowLoginPopup(true);
  };

  const toggleActive = (id: string) => {
    setShowLoginPopup(true);
  };

  const removeGoal = (id: string) => {
    setShowLoginPopup(true);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="flex items-center mb-8">
        <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center mr-4">
          <span className="text-2xl">🎯</span>
        </div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">Goals</h1>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-cyan-200/50 mb-6">
        <h2 className="text-xl font-semibold text-cyan-700 mb-2">Today's Progress</h2>
        <p className="text-cyan-700 mb-4">Usage today: <span className="font-bold">{todayUsage.toFixed(1)} L</span> vs target <span className="font-bold">{overallTarget} L</span></p>
        <div className="w-full h-4 bg-cyan-100 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-cyan-500 to-blue-600" style={{ width: `${progressPct}%` }} />
        </div>
        <p className="text-sm text-cyan-700 mt-2">{progressPct}% of your daily target used</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-cyan-200/50">
          <h2 className="text-xl font-semibold text-cyan-700 mb-4">Create a New Goal</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-cyan-700 mb-2">Name</label>
              <input className="w-full px-4 py-2 border border-cyan-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent" value={newGoal.name} onChange={(e) => setNewGoal({ ...newGoal, name: e.target.value })} placeholder="e.g., Save 20L per day in kitchen" />
            </div>
            <div>
              <label className="block text-sm font-medium text-cyan-700 mb-2">Daily Target (Liters)</label>
              <input type="number" min={5} className="w-full px-4 py-2 border border-cyan-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent" value={newGoal.targetLitersPerDay} onChange={(e) => setNewGoal({ ...newGoal, targetLitersPerDay: Number(e.target.value) })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-cyan-700 mb-2">Description (optional)</label>
              <textarea className="w-full px-4 py-2 border border-cyan-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent" rows={3} value={newGoal.description} onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })} placeholder="How you'll achieve this goal" />
            </div>
            <button onClick={addGoal} className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-cyan-600 hover:to-blue-700 transition-all duration-300">Add Goal</button>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-cyan-200/50">
          <h2 className="text-xl font-semibold text-cyan-700 mb-4">Your Active Goals</h2>
          <div className="space-y-4">
            {goals.filter(g => g.active).map(goal => (
              <div key={goal.id} className="p-4 border border-cyan-200 rounded-lg bg-cyan-50/50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-cyan-800">{goal.name}</h3>
                    <p className="text-sm text-cyan-600 mt-1">{goal.targetLitersPerDay}L per day</p>
                    {goal.description && <p className="text-sm text-cyan-600 mt-1 italic">{goal.description}</p>}
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => toggleActive(goal.id)}
                      className="text-cyan-600 hover:text-cyan-800 transition-colors"
                      title="Deactivate goal"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </button>
                    <button
                      onClick={() => removeGoal(goal.id)}
                      className="text-red-500 hover:text-red-700 transition-colors"
                      title="Remove goal"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {goals.filter(g => g.active).length === 0 && (
              <div className="text-center py-8 text-cyan-600">
                <div className="text-4xl mb-2">🎯</div>
                <p>No active goals yet. Create your first goal above!</p>
              </div>
            )}
          </div>
        </motion.div>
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
                Please log in to set and manage your water conservation goals.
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


