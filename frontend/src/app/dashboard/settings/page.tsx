'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';

type Settings = {
  name: string;
  householdSize: number;
  units: 'metric' | 'imperial';
  notifications: boolean;
  tipsOptIn: boolean;
};

const defaultSettings: Settings = {
  name: 'Hydro Saver',
  householdSize: 3,
  units: 'metric',
  notifications: true,
  tipsOptIn: true,
};

export default function SettingsPage() {
  const router = useRouter();
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [savedMsg, setSavedMsg] = useState('');
  const [showLoginPopup, setShowLoginPopup] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem('aqua_settings');
    if (raw) {
      try { setSettings({ ...defaultSettings, ...JSON.parse(raw) }); } catch {}
    }
  }, []);

  const save = () => {
    setShowLoginPopup(true);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="flex items-center mb-8">
        <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center mr-4">
          <span className="text-2xl">⚙️</span>
        </div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">Settings</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-cyan-200/50">
          <h2 className="text-xl font-semibold text-cyan-700 mb-4">Profile & Household</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-cyan-700 mb-2">Display Name</label>
              <input className="w-full px-4 py-2 border border-cyan-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent" value={settings.name} onChange={(e) => setSettings({ ...settings, name: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-cyan-700 mb-2">Household Size</label>
              <input type="number" min={1} className="w-full px-4 py-2 border border-cyan-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent" value={settings.householdSize} onChange={(e) => setSettings({ ...settings, householdSize: Number(e.target.value) })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-cyan-700 mb-2">Units</label>
              <select className="w-full px-4 py-2 border border-cyan-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent" value={settings.units} onChange={(e) => setSettings({ ...settings, units: e.target.value as Settings['units'] })}>
                <option value="metric">Metric (liters)</option>
                <option value="imperial">Imperial (gallons)</option>
              </select>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-cyan-200/50">
          <h2 className="text-xl font-semibold text-cyan-700 mb-4">Notifications & Tips</h2>
          <div className="space-y-4">
            <label className="flex items-center justify-between p-3 bg-cyan-50 rounded-lg border border-cyan-200">
              <span className="text-cyan-700">Usage alerts (exceeding daily limits)</span>
              <input type="checkbox" checked={settings.notifications} onChange={(e) => setSettings({ ...settings, notifications: e.target.checked })} />
            </label>
            <label className="flex items-center justify-between p-3 bg-cyan-50 rounded-lg border border-cyan-200">
              <span className="text-cyan-700">Weekly conservation tips</span>
              <input type="checkbox" checked={settings.tipsOptIn} onChange={(e) => setSettings({ ...settings, tipsOptIn: e.target.checked })} />
            </label>
            <p className="text-sm text-cyan-700">We'll only use your preferences locally in this demo.</p>
          </div>
        </motion.div>
      </div>

      {savedMsg && <div className="mt-6 text-green-700 bg-green-50 p-3 rounded-lg">{savedMsg}</div>}

      <div className="mt-6">
        <button onClick={save} className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-cyan-600 hover:to-blue-700 transition-all duration-300">Save Settings</button>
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
                Please log in to save your settings and preferences.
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


