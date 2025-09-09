import React, { useState, useRef, useEffect } from 'react';
import { workspacesApi, setWorkspaceHeader } from '@/lib/api';

export default function ProfileMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const [workspaces, setWorkspaces] = useState([]);
  const [currentWs, setCurrentWs] = useState(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifs, setNotifs] = useState([]);
  useEffect(() => {
    function onDoc(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, []);
  useEffect(() => {
    (async () => {
      try {
        const res = await workspacesApi.list();
        setWorkspaces(res.data || []);
        if ((res.data || []).length > 0 && !currentWs) {
          setCurrentWs(res.data[0].id);
          setWorkspaceHeader(res.data[0].id);
        }
      } catch {}
    })();
  }, []);
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className="ml-4 px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-sm text-gray-200 hover:bg-white/20">
        {user.name || user.email}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-48 glass-effect rounded-xl p-2 z-50 shadow-lg">
          <div className="px-3 py-2 text-sm text-gray-300">Signed in as<br/><span className="text-white">{user.email}</span></div>
          <button className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-white/10" onClick={async () => {
            setNotifOpen(!notifOpen);
            if (!notifOpen) {
              const res = await fetch('/api/notifications', { credentials: 'include' });
              const json = await res.json();
              setNotifs(json.data || []);
            }
          }}>Notifications {notifs.filter(n => !n.read_at).length > 0 ? `(${notifs.filter(n => !n.read_at).length})` : ''}</button>
          {notifOpen && (
            <div className="max-h-48 overflow-auto">
              {(notifs || []).map(n => (
                <div key={n._id} className="px-3 py-2 text-sm text-gray-200 flex items-center justify-between">
                  <span>{n.type}: {n.data?.title || ''}</span>
                  {!n.read_at && (
                    <button className="text-yellow-300 text-xs" onClick={async () => {
                      await fetch(`/api/notifications/${n._id}/read`, { method: 'POST', credentials: 'include' });
                      setNotifs(prev => prev.map(x => x._id === n._id ? { ...x, read_at: new Date().toISOString() } : x));
                    }}>mark read</button>
                  )}
                </div>
              ))}
              {(notifs || []).length === 0 && <div className="px-3 py-2 text-sm text-gray-400">No notifications</div>}
            </div>
          )}
          <div className="px-3 py-2">
            <div className="text-xs text-gray-400 mb-1">Workspace</div>
            <select
              value={currentWs || ''}
              onChange={(e) => { setCurrentWs(e.target.value); setWorkspaceHeader(e.target.value); }}
              className="w-full p-2 rounded-lg bg-white/10 border border-white/20 text-white"
            >
              {(workspaces || []).map(ws => (
                <option key={ws.id} value={ws.id} className="bg-gray-800">{ws.name} {ws.role ? `(${ws.role})` : ''}</option>
              ))}
            </select>
          </div>
          <button onClick={onLogout} className="w-full text-left px-3 py-2 rounded-lg text-red-300 hover:bg-white/10">Logout</button>
        </div>
      )}
    </div>
  );
}


