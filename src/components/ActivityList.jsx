import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Edit3, TrendingUp, Users, DollarSign, Target, Building, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import CommentsPanel from '@/components/CommentsPanel';

const categoryIcons = {
  'social-media': Users,
  'physical': TrendingUp,
  'financial': DollarSign,
  'challenges': Target,
  'office': Building
};

const categoryLabels = {
  'social-media': 'Social Media',
  'physical': 'Physical Activities',
  'financial': 'Financial Activities',
  'challenges': 'Challenges',
  'office': 'Office Activities'
};

const platformLabels = {
  'facebook': 'Facebook',
  'instagram': 'Instagram',
  'twitter': 'Twitter',
  'linkedin': 'LinkedIn',
  'youtube': 'YouTube',
  'tiktok': 'TikTok'
};

function ActivityList({ activities, onUpdateMetrics }) {
  if (activities.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-effect rounded-2xl p-12 text-center"
      >
        <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-yellow-500/20 to-green-500/20 flex items-center justify-center">
          <BarChart3 className="w-12 h-12 text-yellow-400" />
        </div>
        <h3 className="text-2xl font-bold text-white mb-4">No Activities Yet</h3>
        <p className="text-gray-300 max-w-md mx-auto">
          Start tracking your activities by clicking the "Add New Activity" button above. 
          Your activities will appear here with real-time metrics and insights.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold gradient-text mb-6">
        Recent Activities ({activities.length})
      </h2>
      
      <AnimatePresence>
        {activities.map((activity, index) => {
          const IconComponent = categoryIcons[activity.category];
          
          return (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ delay: index * 0.1 }}
              className="glass-effect rounded-xl p-6 hover:bg-white/10 transition-all duration-300 group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-500/20 to-green-500/20 flex items-center justify-center">
                    <IconComponent className="w-5 h-5 text-yellow-400" />
                  </div>
                  <div>
                    <span className={`category-badge category-${activity.category}`}>
                      {categoryLabels[activity.category]}
                    </span>
                    {activity.platform && (
                      <span className="ml-2 px-2 py-1 bg-yellow-500/20 text-yellow-300 text-xs rounded-full">
                        {platformLabels[activity.platform]}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center text-sm text-gray-400">
                  <Clock className="w-4 h-4 mr-1" />
                  {activity.date}
                </div>
              </div>

              <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-yellow-300 transition-colors">
                {activity.title}
              </h3>
              
              <p className="text-gray-300 mb-2 leading-relaxed">
                {activity.description}
              </p>
              <div className="text-xs text-gray-400 mb-4 flex gap-3 items-center">
                {activity.due_date && <span>Due: {new Date(activity.due_date).toLocaleDateString()}</span>}
                {activity.tags && activity.tags.length > 0 && (
                  <span>Tags: {activity.tags.join(', ')}</span>
                )}
                {activity.approval?.approved && (
                  <span className="px-2 py-0.5 rounded bg-green-500/20 text-green-300 border border-green-500/30">Approved</span>
                )}
              </div>

              {/* Social Media Metrics */}
              {activity.category === 'social-media' && activity.metrics && (
                <div className="mb-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="bg-white/5 rounded-lg p-3 text-center">
                      <div className="text-lg font-bold text-yellow-400">{activity.metrics.likes}</div>
                      <div className="text-xs text-gray-400">Likes</div>
                    </div>
                    <div className="bg-white/5 rounded-lg p-3 text-center">
                      <div className="text-lg font-bold text-green-400">{activity.metrics.shares}</div>
                      <div className="text-xs text-gray-400">Shares</div>
                    </div>
                    <div className="bg-white/5 rounded-lg p-3 text-center">
                      <div className="text-lg font-bold text-gray-400">{activity.metrics.comments}</div>
                      <div className="text-xs text-gray-400">Comments</div>
                    </div>
                    <div className="bg-white/5 rounded-lg p-3 text-center">
                      <div className="text-lg font-bold text-white">{activity.metrics.reach}</div>
                      <div className="text-xs text-gray-400">Reach</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Update Metrics Button for Social Media */}
              {activity.category === 'social-media' && (
                <div className="flex justify-end">
                  <Button
                    onClick={() => onUpdateMetrics(activity)}
                    variant="outline"
                    size="sm"
                    className="bg-white/5 border-white/20 text-yellow-300 hover:bg-yellow-500/20 hover:border-yellow-500/50 transition-all duration-200"
                  >
                    <Edit3 className="w-4 h-4 mr-2" />
                    Update Metrics
                  </Button>
                </div>
              )}

              <div className="flex items-center justify-between mt-2">
                <div className="text-xs text-gray-400">
                  Reported by: <span className="text-gray-200">{activity.user_id?.name || activity.user_id?.email || 'Unknown'}</span>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={async () => {
                      try {
                        await fetch(`/api/activities/${activity.id}/approve`, { method: 'POST', credentials: 'include' });
                        toast({ title: 'Approved' });
                      } catch (e) { toast({ title: 'Error', description: 'Failed to approve', variant: 'destructive' }); }
                    }}
                    size="sm"
                    className="bg-white/5 border-white/20 text-green-300 hover:bg-green-500/20"
                  >Approve</Button>
                </div>
              </div>

              <CommentsPanel activityId={activity.id} />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

export default ActivityList;