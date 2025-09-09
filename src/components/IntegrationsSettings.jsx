import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';

export default function IntegrationsSettings() {
  const [form, setForm] = useState({ slackWebhookUrl: '', emailFrom: '', reportEmail: '', calendarEnabled: true });
  const [saving, setSaving] = useState(false);
  const [googleCode, setGoogleCode] = useState('');
  useEffect(() => {
    (async () => {
      const res = await fetch('/api/integrations/settings', { credentials: 'include' });
      const json = await res.json();
      if (json.success && json.data) setForm({ ...form, ...json.data });
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  async function save(e) {
    e.preventDefault();
    setSaving(true);
    await fetch('/api/integrations/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(form) });
    setSaving(false);
  }
  return (
    <div className="glass-effect rounded-2xl p-6 mt-6">
      <h3 className="text-xl font-bold gradient-text mb-4">Integrations</h3>
      <form onSubmit={save} className="space-y-4">
        <div>
          <label className="block text-sm text-gray-300 mb-1">Slack Webhook URL</label>
          <input value={form.slackWebhookUrl || ''} onChange={(e) => setForm({ ...form, slackWebhookUrl: e.target.value })} className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white" placeholder="https://hooks.slack.com/services/..." />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Report From (Email)</label>
            <input value={form.emailFrom || ''} onChange={(e) => setForm({ ...form, emailFrom: e.target.value })} className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white" placeholder="noreply@example.com" />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Report Recipient (Email)</label>
            <input value={form.reportEmail || ''} onChange={(e) => setForm({ ...form, reportEmail: e.target.value })} className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white" placeholder="you@example.com" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" checked={!!form.calendarEnabled} onChange={(e) => setForm({ ...form, calendarEnabled: e.target.checked })} />
          <span className="text-gray-300">Enable calendar feed</span>
          <a href="/api/integrations/calendar.ics" className="text-yellow-300 ml-auto">Download .ics</a>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="text-yellow-300" onClick={async () => {
            const r = await fetch('/api/integrations/google/auth-url', { credentials: 'include' });
            const j = await r.json();
            if (j.success && j.data?.url) window.open(j.data.url, '_blank');
          }}>Connect Google Calendar</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            placeholder="Paste Google auth code"
            value={googleCode}
            onChange={(e) => setGoogleCode(e.target.value)}
            className="p-3 rounded-xl bg-white/10 border border-white/20 text-white"
          />
          <Button type="button" onClick={async () => {
            if (!googleCode.trim()) return;
            await fetch('/api/integrations/google/callback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ code: googleCode.trim() }) });
            setGoogleCode('');
          }} className="bg-white/10 text-gray-200">Save Google Connection</Button>
        </div>
        <Button type="submit" disabled={saving} className="bg-gradient-to-r from-yellow-500 to-green-600 text-black">{saving ? 'Saving...' : 'Save Settings'}</Button>
      </form>
    </div>
  );
}


