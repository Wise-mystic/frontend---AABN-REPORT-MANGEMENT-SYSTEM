import React, { useEffect } from 'react';
import { Dialog, DialogTrigger, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import ActivityForm from '@/components/ActivityForm';
import FilterBar from '@/components/FilterBar';
import ActivityList from '@/components/ActivityList';
import { useSearchParams } from 'react-router-dom';
import { ListSkeleton } from '@/components/Skeletons';

export default function ActivitiesPage({ state }) {
  const { activities, filteredActivities, filters, setFilters, showForm, setShowForm, openMetricsModal, addActivity, loadingActivities, activitiesError } = state;
  const [searchParams, setSearchParams] = useSearchParams();
  const [startDate, setStartDate] = React.useState('');
  const [endDate, setEndDate] = React.useState('');

  // Initialize filters from URL
  useEffect(() => {
    const cat = searchParams.get('category');
    const s = searchParams.get('startDate');
    const e = searchParams.get('endDate');
    if (cat && cat !== filters.category) {
      setFilters(prev => ({ ...prev, category: cat }));
    }
    // Initialize into global filters (App) so backend list uses them
    if (s || e) {
      setFilters(prev => ({ ...prev, startDate: s || '', endDate: e || '' }));
      setStartDate(s || '');
      setEndDate(e || '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist filters to URL
  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    params.set('category', filters.category || 'all');
    if (startDate) params.set('startDate', startDate);
    else params.delete('startDate');
    if (endDate) params.set('endDate', endDate);
    else params.delete('endDate');
    setSearchParams(params, { replace: true });
  }, [filters.category, startDate, endDate]);
  return (
    <>
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-yellow-500 to-green-600 text-black px-6 py-3 rounded-xl">Add New Activity</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <ActivityForm onSubmit={addActivity} onCancel={() => setShowForm(false)} />
          </DialogContent>
        </Dialog>
        <div className="flex-1 flex flex-col gap-3">
          <FilterBar filters={filters} setFilters={setFilters} activities={activities} />
          <div className="flex items-center gap-2">
            <input type="date" value={startDate} onChange={(e) => { setStartDate(e.target.value); setFilters(prev => ({ ...prev, startDate: e.target.value })); }} className="p-2 rounded-lg bg-white/10 border border-white/20 text-white" />
            <span className="text-gray-400">to</span>
            <input type="date" value={endDate} onChange={(e) => { setEndDate(e.target.value); setFilters(prev => ({ ...prev, endDate: e.target.value })); }} className="p-2 rounded-lg bg-white/10 border border-white/20 text-white" />
            <Button variant="outline" className="bg-white/10 border-white/20 text-gray-200" onClick={() => { setStartDate(''); setEndDate(''); setFilters(prev => ({ ...prev, startDate: '', endDate: '' })); }}>Clear</Button>
          </div>
        </div>
      </div>
      {loadingActivities && <ListSkeleton items={6} />}
      {activitiesError && (
        <div className="glass-effect rounded-xl p-6 text-center text-red-300">{activitiesError}</div>
      )}
      {!loadingActivities && !activitiesError && (
        <ActivityList activities={filteredActivities} onUpdateMetrics={openMetricsModal} />
      )}
    </>
  );
}


