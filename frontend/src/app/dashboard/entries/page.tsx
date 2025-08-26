'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { waterAPI } from '../../../services/api';
import { useRouter } from 'next/navigation';

interface UsageEntry {
  id?: string;
  amountLiters: number;
  date: string;
  notes?: string;
}

export default function EntriesPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<UsageEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showLoginPopup, setShowLoginPopup] = useState(false);

  useEffect(() => {
    const fetchEntries = async () => {
      try {
        setLoading(true);
        const res = await waterAPI.getUsages();
        const list: UsageEntry[] = res.data?.usages || [];
        // Sort by date desc
        list.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setEntries(list);
      } catch (err: any) {
        console.error('Failed to load entries', err);
        setError('Failed to load entries');
      } finally {
        setLoading(false);
      }
    };

    fetchEntries();
  }, []);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="flex items-center mb-8">
        <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center mr-4">
          <span className="text-2xl">📚</span>
        </div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
          Water Usage Entries
        </h1>
      </div>

      {loading && (
        <div className="text-cyan-600">Loading entries...</div>
      )}
      {error && (
        <div className="text-red-600">{error}</div>
      )}

      {!loading && !error && (
        <div className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-cyan-200/50">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-cyan-200">
              <thead className="bg-cyan-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-cyan-700">Date</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-cyan-700">Amount (L)</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-cyan-700">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cyan-100">
                {entries.length === 0 && (
                  <tr>
                    <td className="px-4 py-4 text-cyan-600" colSpan={3}>No entries yet.</td>
                  </tr>
                )}
                {entries.map((e, idx) => (
                  <tr key={(e.id ?? '') + idx} className="hover:bg-cyan-50/50">
                    <td className="px-4 py-3 text-cyan-800">{new Date(e.date).toLocaleString()}</td>
                    <td className="px-4 py-3 text-cyan-800 font-semibold">{e.amountLiters}</td>
                    <td className="px-4 py-3 text-cyan-700">{e.notes || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="mt-8 text-center">
        <button
          onClick={() => setShowLoginPopup(true)}
          className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl"
        >
          Add New Entry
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
                Please log in to add new water usage entries and track your consumption.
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


