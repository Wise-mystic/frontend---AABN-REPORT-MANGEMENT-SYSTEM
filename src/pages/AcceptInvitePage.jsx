import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';

export default function AcceptInvitePage() {
  const [params] = useSearchParams();
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const token = params.get('token') || '';
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      toast({ title: 'Invalid invite token', variant: 'destructive' });
    }
  }, [token]);

  async function accept(e) {
    e.preventDefault();
    if (!token) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/invites/accept', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ token, name, password }) });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Failed to accept invite');
      toast({ title: 'Invite accepted' });
      navigate('/dashboard', { replace: true });
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'Failed to accept invite', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto glass-effect rounded-2xl p-6">
      <h2 className="text-2xl font-bold gradient-text mb-4">Accept invite</h2>
      <form onSubmit={accept} className="space-y-4">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Set a password (optional)" className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400" />
        <Button type="submit" disabled={submitting || !token} className="w-full bg-gradient-to-r from-yellow-500 to-green-600 text-black">
          {submitting ? 'Accepting...' : 'Accept invite'}
        </Button>
      </form>
    </div>
  );
}


