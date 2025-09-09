import React, { useEffect, useState } from 'react';
import { goalsApi } from '@/lib/api';
import { Button } from '@/components/ui/button';

export default function GoalsPanel() {
  const [goals, setGoals] = useState([]);
  const [progress, setProgress] = useState([]);
  const [name, setName] = useState('Monthly Activities');
  const [type, setType] = useState('activities');
  const [target, setTarget] = useState(20);
  const [period, setPeriod] = useState('monthly');

  async function load() {
    const [g, p] = await Promise.all([goalsApi.list(), goalsApi.progress()]);
    setGoals(g.data || []);
    setProgress(p.data || []);
  }
  useEffect(() => { load(); }, []);

  async function addGoal(e) {
    e.preventDefault();
    try {
      await goalsApi.create({ name, type, target: Number(target), period });
      setName('');
      await load();
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="glass-effect rounded-2xl p-6 mt-6">
      <h3 className="text-xl font-bold gradient-text mb-3">Goals</h3>
      <form onSubmit={addGoal} className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Goal name" className="p-3 rounded-xl bg-white/10 border border-white/20 text-white" />
        <select value={type} onChange={(e) => setType(e.target.value)} className="p-3 rounded-xl bg-white/10 border border-white/20 text-white">
          <option value="activities" className="bg-gray-800">Activities</option>
          <option value="likes" className="bg-gray-800">Likes</option>
          <option value="shares" className="bg-gray-800">Shares</option>
          <option value="comments" className="bg-gray-800">Comments</option>
          <option value="reach" className="bg-gray-800">Reach</option>
        </select>
        <input type="number" min="1" value={target} onChange={(e) => setTarget(Number(e.target.value))} className="p-3 rounded-xl bg-white/10 border border-white/20 text-white" />
        <select value={period} onChange={(e) => setPeriod(e.target.value)} className="p-3 rounded-xl bg-white/10 border border-white/20 text-white">
          <option value="weekly" className="bg-gray-800">Weekly</option>
          <option value="monthly" className="bg-gray-800">Monthly</option>
          <option value="quarterly" className="bg-gray-800">Quarterly</option>
        </select>
        <Button type="submit" className="md:col-span-4 bg-gradient-to-r from-yellow-500 to-green-600 text-black">Add Goal</Button>
      </form>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {(progress || []).map((g) => (
          <div key={g.id} className="bg-white/5 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="text-white font-semibold">{g.name}</div>
              <div className="text-gray-300 text-sm">{g.current}/{g.target}</div>
            </div>
            <div className="w-full bg-white/10 rounded-full h-2">
              <div className="bg-yellow-400 h-2 rounded-full" style={{ width: `${g.pct}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


