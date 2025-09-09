import React, { useEffect, useState } from 'react';
import { commentsApi } from '@/lib/api';
import { Button } from '@/components/ui/button';

export default function CommentsPanel({ activityId }) {
  const [items, setItems] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await commentsApi.list(activityId);
        setItems(res.data);
      } catch (e) {}
    })();
  }, [activityId]);

  async function addComment(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    try {
      const res = await commentsApi.create(activityId, text.trim());
      setItems(prev => [...prev, res.data]);
      setText('');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-4">
      <div className="text-sm text-gray-300 mb-2">Comments</div>
      <div className="space-y-2 max-h-40 overflow-auto pr-2">
        {items.map(c => (
          <div key={c._id} className="bg-white/5 rounded-lg p-2 text-sm text-gray-200">
            {c.body}
            <div className="text-xs text-gray-400 mt-1">{new Date(c.created_at).toLocaleString()}</div>
          </div>
        ))}
        {items.length === 0 && <div className="text-xs text-gray-400">No comments yet</div>}
      </div>
      <form onSubmit={addComment} className="flex gap-2 mt-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a comment..."
          className="flex-1 p-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400"
        />
        <Button type="submit" disabled={loading} className="bg-white/10 text-gray-200 border border-white/20">
          {loading ? '...' : 'Add'}
        </Button>
      </form>
    </div>
  );
}


