import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

const categories = [
  { value: 'social-media', label: 'Social Media', icon: '📱' },
  { value: 'physical', label: 'Physical Activities', icon: '🏃' },
  { value: 'financial', label: 'Financial Activities', icon: '💰' },
  { value: 'challenges', label: 'Challenges', icon: '🎯' },
  { value: 'office', label: 'Office Activities', icon: '🏢' }
];

const platforms = [
  { value: 'facebook', label: 'Facebook' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'twitter', label: 'Twitter' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'tiktok', label: 'TikTok' }
];

function ActivityForm({ onSubmit }) {
  const [formData, setFormData] = useState({
    category: '',
    platform: '',
    title: '',
    description: '',
    metrics: null,
    due_date: '',
    tags: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.category || !formData.title || !formData.description) {
      toast({
        title: "⚠️ Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
        duration: 3000,
      });
      return;
    }

    if (formData.category === 'social-media' && !formData.platform) {
      toast({
        title: "⚠️ Platform Required",
        description: "Please select a social media platform.",
        variant: "destructive",
        duration: 3000,
      });
      return;
    }

    setIsSubmitting(true);

    await new Promise(resolve => setTimeout(resolve, 800));

    const activityData = {
      category: formData.category,
      platform: formData.category === 'social-media' ? formData.platform : null,
      title: formData.title,
      description: formData.description,
      timestamp: new Date().toISOString(),
      due_date: formData.due_date ? new Date(formData.due_date).toISOString() : null,
      tags: formData.tags ? formData.tags.split(',').map(t => t.trim()).filter(Boolean) : []
    };

    onSubmit(activityData);
    setIsSubmitting(false);
    
    setFormData({
      category: '',
      platform: '',
      title: '',
      description: '',
      metrics: null,
      due_date: '',
      tags: ''
    });
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
      ...(field === 'category' && value !== 'social-media' ? { platform: '' } : {})
    }));
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-2xl font-bold gradient-text flex items-center">
          <Sparkles className="w-6 h-6 mr-2 text-yellow-400" />
          New Activity
        </DialogTitle>
        <DialogDescription className="text-gray-300">
          Fill in the details for your new marketing activity.
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4 mt-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Activity Category *
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {categories.map((category) => (
              <motion.button
                key={category.value}
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleChange('category', category.value)}
                className={`p-3 text-sm sm:text-base rounded-xl border-2 transition-all duration-200 text-left ${
                  formData.category === category.value
                    ? 'border-yellow-500 bg-yellow-500/20 text-white'
                    : 'border-white/20 bg-white/5 text-gray-300 hover:border-yellow-400 hover:bg-yellow-400/10'
                }`}
              >
                <span className="text-lg mr-2">{category.icon}</span>
                {category.label}
              </motion.button>
            ))}
          </div>
        </div>

        <AnimatePresence>
          {formData.category === 'social-media' && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: '1rem' }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.3 }}
            >
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Social Media Platform *
              </label>
              <select
                value={formData.platform}
                onChange={(e) => handleChange('platform', e.target.value)}
                className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 focus:outline-none transition-all duration-200"
              >
                <option value="" className="bg-gray-800">Select Platform</option>
                {platforms.map((platform) => (
                  <option key={platform.value} value={platform.value} className="bg-gray-800">
                    {platform.label}
                  </option>
                ))}
              </select>
            </motion.div>
          )}
        </AnimatePresence>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Activity Title *
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => handleChange('title', e.target.value)}
            placeholder="Enter activity title..."
            className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 focus:outline-none transition-all duration-200"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Description *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Describe your activity..."
            rows={3}
            className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 focus:outline-none transition-all duration-200 resize-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Due date</label>
            <input
              type="date"
              value={formData.due_date}
              onChange={(e) => handleChange('due_date', e.target.value)}
              className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Tags (comma separated)</label>
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => handleChange('tags', e.target.value)}
              placeholder="e.g., campaign, q1"
              className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400"
            />
          </div>
        </div>

        <div className="flex gap-3">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-gradient-to-r from-yellow-500 to-green-600 hover:from-yellow-600 hover:to-green-700 text-black font-semibold py-3 rounded-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          {isSubmitting ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-5 h-5 border-2 border-black border-t-transparent rounded-full mr-2"
            />
          ) : (
            <Send className="w-5 h-5 mr-2" />
          )}
          {isSubmitting ? 'Adding Activity...' : 'Add Activity'}
        </Button>
        <QuickTemplates onPick={(tpl) => {
          setFormData(prev => ({
            ...prev,
            category: tpl.category || prev.category,
            platform: tpl.platform || prev.platform,
            title: tpl.title || prev.title,
            description: tpl.description || prev.description,
            status: tpl.status || prev.status,
            tags: tpl.tags ? tpl.tags.join(', ') : prev.tags,
          }));
        }} />
        </div>
      </form>
    </>
  );
}

function QuickTemplates({ onPick }) {
  const templates = [
    { label: 'IG Post', category: 'social-media', platform: 'instagram', title: 'Instagram Campaign Post', description: 'Publish promo post with hashtags', status: 'in-progress', tags: ['campaign'] },
    { label: 'Finance Review', category: 'financial', title: 'Monthly Finance Review', description: 'Reconcile expenses & generate report', status: 'todo', tags: ['monthly'] },
  ];
  return (
    <div>
      <select
        onChange={(e) => {
          const i = Number(e.target.value);
          if (Number.isInteger(i)) onPick(templates[i]);
          e.target.selectedIndex = 0;
        }}
        className="p-3 rounded-xl bg-white/10 border border-white/20 text-white"
      >
        <option>Quick template</option>
        {templates.map((t, idx) => (
          <option key={idx} value={idx} className="bg-gray-800">{t.label}</option>
        ))}
      </select>
    </div>
  );
}

export default ActivityForm;