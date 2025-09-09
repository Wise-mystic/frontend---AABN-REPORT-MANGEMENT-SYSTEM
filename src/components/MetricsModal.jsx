import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';

function MetricsModal({ activity, isOpen, onClose, onUpdate }) {
  const [metrics, setMetrics] = useState({
    likes: 0,
    shares: 0,
    comments: 0,
    reach: 0
  });
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (activity && activity.metrics) {
      setMetrics(activity.metrics);
    }
  }, [activity]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsUpdating(true);

    await onUpdate(activity.id, metrics);
    setIsUpdating(false);
    onClose();
  };

  const handleMetricChange = (field, value) => {
    const numValue = Math.max(0, parseInt(value) || 0);
    setMetrics(prev => ({
      ...prev,
      [field]: numValue
    }));
  };

  if (!activity) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-effect rounded-2xl p-6 w-full max-w-md"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold gradient-text flex items-center">
                <TrendingUp className="w-6 h-6 mr-2 text-yellow-400" />
                Update Metrics
              </h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="text-gray-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white mb-2">{activity.title}</h3>
              <p className="text-sm text-gray-300">{activity.platform}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Likes
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={metrics.likes}
                    onChange={(e) => handleMetricChange('likes', e.target.value)}
                    className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 focus:outline-none transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Shares
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={metrics.shares}
                    onChange={(e) => handleMetricChange('shares', e.target.value)}
                    className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 focus:outline-none transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Comments
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={metrics.comments}
                    onChange={(e) => handleMetricChange('comments', e.target.value)}
                    className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:border-gray-500 focus:ring-2 focus:ring-gray-500/20 focus:outline-none transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Reach
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={metrics.reach}
                    onChange={(e) => handleMetricChange('reach', e.target.value)}
                    className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:border-white/50 focus:ring-2 focus:ring-white/20 focus:outline-none transition-all duration-200"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  className="flex-1 bg-white/5 border-white/20 text-gray-300 hover:bg-white/10 hover:border-white/30"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isUpdating}
                  className="flex-1 bg-gradient-to-r from-yellow-500 to-green-600 hover:from-yellow-600 hover:to-green-700 text-black font-semibold transition-all duration-300 disabled:opacity-50"
                >
                  {isUpdating ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-4 h-4 border-2 border-black border-t-transparent rounded-full mr-2"
                    />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  {isUpdating ? 'Updating...' : 'Update'}
                </Button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default MetricsModal;