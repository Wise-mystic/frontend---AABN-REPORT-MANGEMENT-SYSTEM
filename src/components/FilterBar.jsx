import React from 'react';
import { motion } from 'framer-motion';
import { Filter, Calendar } from 'lucide-react';

const categoryOptions = [
  { value: 'all', label: 'All Categories' },
  { value: 'social-media', label: 'Social Media' },
  { value: 'physical', label: 'Physical' },
  { value: 'financial', label: 'Financial' },
  { value: 'challenges', label: 'Challenges' },
  { value: 'office', label: 'Office' }
];

function FilterBar({ filters, setFilters, activities }) {
  const uniqueDates = ['all', ...new Set(activities.map(activity => activity.date))];

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col sm:flex-row gap-4 flex-1"
    >
      {/* Category Filter */}
      <div className="flex items-center space-x-2 flex-1">
        <Filter className="w-5 h-5 text-yellow-400" />
        <select
          value={filters.category}
          onChange={(e) => handleFilterChange('category', e.target.value)}
          className="flex-1 p-3 rounded-xl bg-white/10 border border-white/20 text-white focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 focus:outline-none transition-all duration-200"
        >
          {categoryOptions.map((option) => (
            <option key={option.value} value={option.value} className="bg-gray-800">
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Date Filter */}
      <div className="flex items-center space-x-2 flex-1">
        <Calendar className="w-5 h-5 text-green-400" />
        <select
          value={filters.date}
          onChange={(e) => handleFilterChange('date', e.target.value)}
          className="flex-1 p-3 rounded-xl bg-white/10 border border-white/20 text-white focus:border-green-500 focus:ring-2 focus:ring-green-500/20 focus:outline-none transition-all duration-200"
        >
          <option value="all" className="bg-gray-800">All Dates</option>
          {uniqueDates.slice(1).map((date) => (
            <option key={date} value={date} className="bg-gray-800">
              {date}
            </option>
          ))}
        </select>
      </div>
    </motion.div>
  );
}

export default FilterBar;