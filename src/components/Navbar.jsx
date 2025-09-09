import React, { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

export default function Navbar({ user, onLogout }) {
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/notifications', { credentials: 'include' });
        const json = await res.json();
        setUnread((json.data || []).filter(n => !n.read_at).length);
      } catch {}
    })();
  }, []);
  return (
    <nav className="glass-effect rounded-2xl p-4 mb-6">
      <div className="flex items-center justify-between">
        <Link to="/" className="text-lg font-bold gradient-text">Report Hub</Link>
        <button className="md:hidden px-3 py-2 text-sm bg-white/10 border border-white/20 rounded-lg text-gray-200" onClick={() => setOpen(!open)}>
          Menu
        </button>
        <div className="hidden md:flex items-center gap-4 text-sm">
          <NavLink to="/dashboard" className={({isActive}) => isActive ? 'text-yellow-300 border-b-2 border-yellow-400' : 'text-gray-300'}>Dashboard</NavLink>
          <NavLink to="/activities" className={({isActive}) => isActive ? 'text-yellow-300 border-b-2 border-yellow-400' : 'text-gray-300'}>Activities</NavLink>
          <NavLink to="/integrations" className={({isActive}) => isActive ? 'text-yellow-300 border-b-2 border-yellow-400' : 'text-gray-300'}>Integrations</NavLink>
          <NavLink to="/team" className={({isActive}) => isActive ? 'text-yellow-300 border-b-2 border-yellow-400' : 'text-gray-300'}>Team</NavLink>
          <NavLink to="/notifications" className={({isActive}) => isActive ? 'text-yellow-300 border-b-2 border-yellow-400' : 'text-gray-300'}>
            Notifications{unread > 0 ? ` (${unread})` : ''}
          </NavLink>
          {user ? (
            <button onClick={onLogout} className="px-3 py-2 text-sm bg-white/10 border border-white/20 rounded-lg text-gray-200">Logout</button>
          ) : null}
        </div>
      </div>
      {open && (
        <div className="md:hidden mt-3 flex flex-col gap-2 text-sm">
          <NavLink onClick={() => setOpen(false)} to="/dashboard" className={({isActive}) => 'px-3 py-2 rounded-lg ' + (isActive ? 'bg-yellow-500/20 text-yellow-300' : 'text-gray-300 bg-white/5')}>Dashboard</NavLink>
          <NavLink onClick={() => setOpen(false)} to="/activities" className={({isActive}) => 'px-3 py-2 rounded-lg ' + (isActive ? 'bg-yellow-500/20 text-yellow-300' : 'text-gray-300 bg-white/5')}>Activities</NavLink>
          <NavLink onClick={() => setOpen(false)} to="/integrations" className={({isActive}) => 'px-3 py-2 rounded-lg ' + (isActive ? 'bg-yellow-500/20 text-yellow-300' : 'text-gray-300 bg-white/5')}>Integrations</NavLink>
          <NavLink onClick={() => setOpen(false)} to="/team" className={({isActive}) => 'px-3 py-2 rounded-lg ' + (isActive ? 'bg-yellow-500/20 text-yellow-300' : 'text-gray-300 bg-white/5')}>Team</NavLink>
          <NavLink onClick={() => setOpen(false)} to="/notifications" className={({isActive}) => 'px-3 py-2 rounded-lg ' + (isActive ? 'bg-yellow-500/20 text-yellow-300' : 'text-gray-300 bg-white/5')}>
            Notifications{unread > 0 ? ` (${unread})` : ''}
          </NavLink>
          {user ? (
            <button onClick={() => { setOpen(false); onLogout(); }} className="px-3 py-2 text-sm bg-white/10 border border-white/20 rounded-lg text-gray-200">Logout</button>
          ) : null}
        </div>
      )}
    </nav>
  );
}


