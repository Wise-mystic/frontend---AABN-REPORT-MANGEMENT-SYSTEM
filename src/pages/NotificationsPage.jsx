import React, { useEffect, useState } from 'react';

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch('/api/notifications', { credentials: 'include' });
    const json = await res.json();
    setItems(json.data || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function markRead(id) {
    await fetch(`/api/notifications/${id}/read`, { method: 'POST', credentials: 'include' });
    setItems(prev => prev.map(n => n._id === id ? { ...n, read_at: new Date().toISOString() } : n));
  }

  return (
    <div className="glass-effect rounded-2xl p-6">
      <h2 className="text-2xl font-bold gradient-text mb-4">Notifications</h2>
      {loading ? (<div className="text-gray-300">Loading...</div>) : (
        <div className="space-y-2">
          {(items || []).map(n => (
            <div key={n._id} className="flex items-center justify-between bg-white/5 rounded-xl p-3">
              <div className="text-gray-200 text-sm">{n.type}: {n.data?.title || ''}</div>
              <div className="text-xs text-gray-400">{new Date(n.created_at).toLocaleString()}</div>
              {!n.read_at && (
                <button className="text-yellow-300 text-sm" onClick={() => markRead(n._id)}>Mark read</button>
              )}
            </div>
          ))}
          {(items || []).length === 0 && <div className="text-gray-400">No notifications</div>}
        </div>
      )}
    </div>
  );
}


