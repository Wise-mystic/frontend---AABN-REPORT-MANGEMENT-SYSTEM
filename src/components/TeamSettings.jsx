import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';

export default function TeamSettings({ workspaceId }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [roleEdits, setRoleEdits] = useState({});
  const [wsId, setWsId] = useState(workspaceId || null);
  const [invites, setInvites] = useState([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('member');
  const [myRole, setMyRole] = useState(null);

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/workspaces/${wsId}/members`, { credentials: 'include' });
    const json = await res.json();
    setMembers(json.data || []);
    const ri = await fetch(`/api/invites/${wsId}/invites`, { credentials: 'include' });
    const ji = await ri.json();
    setInvites(ji.data || []);
    // derive my role from members list
    const my = (json.data || []).find(m => m.user?.email && m.user.email.toLowerCase() === (window?.CURRENT_USER_EMAIL || '').toLowerCase());
    if (my?.role) setMyRole(my.role);
    setLoading(false);
  }
  useEffect(() => {
    (async () => {
      if (!wsId) {
        const res = await fetch('/api/workspaces', { credentials: 'include' });
        const json = await res.json();
        const first = (json.data || [])[0]?.id;
        if (first) setWsId(first);
      }
      if (wsId) load();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wsId]);

  async function saveRole(memberId) {
    const role = roleEdits[memberId];
    await fetch(`/api/workspaces/${wsId}/members/${memberId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ role }) });
    await load();
  }

  async function remove(memberId) {
    await fetch(`/api/workspaces/${wsId}/members/${memberId}`, { method: 'DELETE', credentials: 'include' });
    await load();
  }

  async function createInvite() {
    try {
      const res = await fetch(`/api/invites/${wsId}/invites`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ email: inviteEmail, role: inviteRole }) });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Failed');
      toast({ title: 'Invite sent', description: inviteEmail });
      setInviteEmail('');
      await load();
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'Failed to invite', variant: 'destructive' });
    }
  }

  async function resendInvite(id) {
    await fetch(`/api/invites/${wsId}/invites/${id}/resend`, { method: 'POST', credentials: 'include' });
    toast({ title: 'Invite resent' });
  }

  async function revokeInvite(id) {
    await fetch(`/api/invites/${wsId}/invites/${id}`, { method: 'DELETE', credentials: 'include' });
    toast({ title: 'Invite revoked' });
    await load();
  }

  return (
    <div className="glass-effect rounded-2xl p-6 mt-6">
      <h3 className="text-xl font-bold gradient-text mb-4">Team</h3>
      {/* Invite form */}
      {(myRole === 'admin' || myRole === 'manager') && (
      <div className="mb-6 flex flex-col md:flex-row gap-2">
        <input value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="Email to invite" className="flex-1 p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400" />
        <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} className="p-3 rounded-xl bg-white/10 border border-white/20 text-white">
          <option value="member" className="bg-gray-800">Member</option>
          <option value="manager" className="bg-gray-800">Manager</option>
          <option value="admin" className="bg-gray-800">Admin</option>
        </select>
        <Button onClick={createInvite} className="bg-gradient-to-r from-yellow-500 to-green-600 text-black">Invite</Button>
      </div>
      )}

      {loading ? <div className="text-gray-300">Loading...</div> : (
        <div className="space-y-2">
          {(members || []).map(m => (
            <div key={m.id} className="flex items-center justify-between bg-white/5 rounded-xl p-3">
              <div className="text-gray-200 text-sm">{m.user?.name} <span className="text-gray-400">({m.user?.email})</span></div>
              <div className="flex items-center gap-2">
                <select value={roleEdits[m.id] ?? m.role} onChange={(e) => setRoleEdits({ ...roleEdits, [m.id]: e.target.value })} className="p-2 rounded-lg bg-white/10 border border-white/20 text-white">
                  <option value="member" className="bg-gray-800">Member</option>
                  <option value="manager" className="bg-gray-800">Manager</option>
                  <option value="admin" className="bg-gray-800">Admin</option>
                </select>
                <Button size="sm" className="bg-white/10 text-gray-200" onClick={() => saveRole(m.id)}>Save</Button>
                <Button size="sm" className="bg-red-500/20 text-red-300" onClick={() => remove(m.id)}>Remove</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Invites list */}
      <div className="mt-8">
        <h4 className="text-lg font-bold text-white mb-2">Pending invites</h4>
        <div className="space-y-2">
          {(invites || []).filter(i => i.status === 'pending').map(i => (
            <div key={i.id} className="flex items-center justify-between bg-white/5 rounded-xl p-3">
              <div className="text-gray-200 text-sm">{i.email} <span className="text-gray-400">({i.role})</span></div>
              <div className="flex items-center gap-2">
                {(myRole === 'admin' || myRole === 'manager') && (<>
                  <Button size="sm" className="bg-white/10 text-gray-200" onClick={() => resendInvite(i.id)}>Resend</Button>
                  <Button size="sm" className="bg-red-500/20 text-red-300" onClick={() => revokeInvite(i.id)}>Revoke</Button>
                </>)}
              </div>
            </div>
          ))}
          {invites.filter(i => i.status === 'pending').length === 0 && (
            <div className="text-gray-400 text-sm">No pending invites.</div>
          )}
        </div>
      </div>
    </div>
  );
}


