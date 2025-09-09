import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { activitiesApi } from '@/lib/api';
import GoalsPanel from '@/components/GoalsPanel';
import { CardSkeleton } from '@/components/Skeletons';

export default function Dashboard() {
  const [data, setData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const [seriesRes, dashRes] = await Promise.all([
          fetch(`/api/analytics/series${buildRangeQuery(startDate, endDate)}`, { credentials: 'include' }),
          fetch(`/api/analytics/dashboard${buildRangeQuery(startDate, endDate)}`, { credentials: 'include' })
        ]);
        const seriesJson = await seriesRes.json();
        const dashJson = await dashRes.json();
        if (seriesJson.success) {
          const mapped = seriesJson.data.map(p => ({
            date: new Date(p.snapshot_at).toLocaleDateString(),
            likes: p.likes,
            shares: p.shares,
            comments: p.comments,
            reach: p.reach,
          }));
          setData(mapped);
        }
        if (dashJson.success) setSummary(dashJson.data);
      } finally {
        setLoading(false);
      }
    })();
  }, [startDate, endDate]);

  function buildRangeQuery(s, e) {
    const qs = new URLSearchParams();
    if (s) qs.set('startDate', new Date(s).toISOString());
    if (e) qs.set('endDate', new Date(e).toISOString());
    const str = qs.toString();
    return str ? `?${str}` : '';
  }

  return (
    <div className="glass-effect rounded-2xl p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
        <h2 className="text-2xl font-bold gradient-text">Metrics Trends</h2>
        <div className="flex items-center gap-2 text-sm">
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="p-2 rounded-lg bg-white/10 border border-white/20 text-white" />
          <span className="text-gray-400">to</span>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="p-2 rounded-lg bg-white/10 border border-white/20 text-white" />
          <button onClick={() => { setStartDate(''); setEndDate(''); }} className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-gray-200">Clear</button>
        </div>
      </div>
      {loading && <CardSkeleton rows={4} />}
      {!loading && summary && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          {Object.entries(summary.byCategory || {}).map(([k, v]) => (
            <div key={k} className="bg-white/5 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-white">{v}</div>
              <div className="text-sm text-gray-300">{k}</div>
            </div>
          ))}
        </div>
      )}
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
            <XAxis dataKey="date" stroke="#ccc" />
            <YAxis stroke="#ccc" />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="likes" stroke="#eab308" dot={false} />
            <Line type="monotone" dataKey="shares" stroke="#22c55e" dot={false} />
            <Line type="monotone" dataKey="comments" stroke="#9ca3af" dot={false} />
            <Line type="monotone" dataKey="reach" stroke="#ffffff" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <GoalsPanel />
    </div>
  );
}


