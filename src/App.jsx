import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Plus, TrendingUp, Users, DollarSign, Target, Building } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Toaster } from '@/components/ui/toaster';
import { toast } from '@/components/ui/use-toast';
import { Dialog, DialogTrigger, DialogContent } from '@/components/ui/dialog';
import ActivityForm from '@/components/ActivityForm';
import ActivityList from '@/components/ActivityList';
import FilterBar from '@/components/FilterBar';
import MetricsModal from '@/components/MetricsModal';
import { activitiesApi, authApi, mapActivityFromServer } from '@/lib/api';
import Auth from '@/components/Auth';
import ProfileMenu from '@/components/ProfileMenu';
import Navbar from '@/components/Navbar';
import Container from '@/components/Container';
import ProtectedRoute from '@/components/ProtectedRoute';
import AuthPage from '@/pages/AuthPage';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
const DashboardPage = lazy(() => import('@/pages/DashboardPage'));
const ActivitiesPage = lazy(() => import('@/pages/ActivitiesPage'));
const IntegrationsPage = lazy(() => import('@/pages/IntegrationsPage'));
const TeamPage = lazy(() => import('@/pages/TeamPage'));
const SettingsPage = lazy(() => import('@/pages/SettingsPage'));
const NotFound = lazy(() => import('@/pages/NotFound'));
const NotificationsPage = lazy(() => import('@/pages/NotificationsPage'));
const AcceptInvitePage = lazy(() => import('@/pages/AcceptInvitePage'));
import Pagination from '@/components/Pagination';

function App() {
  const [activities, setActivities] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters] = useState({
    category: 'all',
    startDate: '',
    endDate: '',
  });
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [showMetricsModal, setShowMetricsModal] = useState(false);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loadingActivities, setLoadingActivities] = useState(false);
  const [activitiesError, setActivitiesError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });

  useEffect(() => {
    // On mount, fetch user and initial activities
    (async () => {
      try {
        const me = await authApi.me();
        setUser(me.data.user);
      } catch (e) {
        // not logged in; ignore
      }
      setAuthLoading(false);
    })();
  }, []);

  useEffect(() => {
    // Load activities whenever user becomes available
    if (!user) return;
    loadActivities({ resetPage: true });
  }, [user]);

  useEffect(() => {
    if (!user) return;
    loadActivities();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, pagination.page]);

  async function loadActivities({ resetPage = false } = {}) {
    try {
      setLoadingActivities(true);
      setActivitiesError(null);
      const page = resetPage ? 1 : pagination.page;
      const params = {
        limit: pagination.limit,
        page,
      };
      if (filters.category && filters.category !== 'all') params.category = filters.category;
      if (filters.startDate) params.startDate = new Date(filters.startDate).toISOString();
      if (filters.endDate) params.endDate = new Date(filters.endDate).toISOString();
      const list = await activitiesApi.list(params);
      setActivities(list.data.items.map(mapActivityFromServer));
      setPagination(prev => ({ ...prev, page, total: list.data.total }));
    } catch (e) {
      setActivitiesError(e.message || 'Failed to load activities');
    } finally {
      setLoadingActivities(false);
    }
  }

  const handleLogout = async () => {
    try {
      await authApi.logout();
      setUser(null);
      setActivities([]);
      toast({ title: 'Logged out' });
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'Failed to logout', variant: 'destructive' });
    }
  };

  const addActivity = async (activityData) => {
    try {
      const payload = {
        category: activityData.category,
        platform: activityData.category === 'social-media' ? activityData.platform : undefined,
        title: activityData.title,
        description: activityData.description,
        timestamp: new Date().toISOString(),
      };
      const created = await activitiesApi.create(payload);
      const mapped = mapActivityFromServer(created.data);
      setActivities(prev => [mapped, ...prev]);
    setShowForm(false);
      toast({ title: '🎉 Activity Added!', description: 'Your activity has been successfully recorded.', duration: 3000 });
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'Failed to create activity', variant: 'destructive' });
    }
  };

  const updateMetrics = async (activityId, metrics) => {
    try {
      await activitiesApi.patchMetrics(activityId, metrics);
      setActivities(prev => prev.map(a => (a.id === activityId ? { ...a, metrics } : a)));
      toast({ title: '📊 Metrics Updated!', description: 'Social media metrics have been successfully updated.', duration: 3000 });
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'Failed to update metrics', variant: 'destructive' });
    }
  };

  const openMetricsModal = (activity) => {
    setSelectedActivity(activity);
    setShowMetricsModal(true);
  };

  const filteredActivities = activities.filter(activity => {
    const categoryMatch = filters.category === 'all' || activity.category === filters.category;
    let dateMatch = true;
    if (filters.startDate || filters.endDate) {
      const ts = activity.timestamp ? new Date(activity.timestamp) : (activity.created_at ? new Date(activity.created_at) : null);
      if (!ts) return false;
      if (filters.startDate && ts < new Date(filters.startDate)) dateMatch = false;
      if (filters.endDate && ts > new Date(filters.endDate)) dateMatch = false;
    }
    return categoryMatch && dateMatch;
  });

  const stats = {
    total: activities.length,
    socialMedia: activities.filter(a => a.category === 'social-media').length,
    physical: activities.filter(a => a.category === 'physical').length,
    financial: activities.filter(a => a.category === 'financial').length,
    challenges: activities.filter(a => a.category === 'challenges').length,
    office: activities.filter(a => a.category === 'office').length
  };

  return (
    <>
      <Helmet>
        <title>Activity Reporting System - Track Your Digital Marketing Activities</title>
        <meta name="description" content="Comprehensive activity reporting system for tracking social media, physical activities, financial tasks, challenges, and office work with real-time metrics and analytics." />
        <meta property="og:title" content="Activity Reporting System - Track Your Digital Marketing Activities" />
        <meta property="og:description" content="Comprehensive activity reporting system for tracking social media, physical activities, financial tasks, challenges, and office work with real-time metrics and analytics." />
      </Helmet>
      
      <BrowserRouter>
      <Container>
          {/* Auth handled via /auth route */}
          {/* Header + Navbar */}
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
            <div className={`flex items-center ${user ? 'justify-between' : 'justify-center'}`}>
              <h1 className="text-3xl lg:text-4xl font-bold gradient-text">Activity Reporting System</h1>
              {user && (<ProfileMenu user={user} onLogout={handleLogout} />)}
            </div>
            {user && (<Navbar user={user} onLogout={handleLogout} />)}
          </motion.div>

          {/* Stats Cards */}
          {user && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8"
          >
            <div className="glass-effect rounded-xl p-4 text-center">
              <TrendingUp className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{stats.total}</div>
              <div className="text-sm text-gray-300">Total</div>
            </div>
            <div className="glass-effect rounded-xl p-4 text-center">
              <Users className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{stats.socialMedia}</div>
              <div className="text-sm text-yellow-300">Social</div>
            </div>
            <div className="glass-effect rounded-xl p-4 text-center">
              <TrendingUp className="w-6 h-6 text-green-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{stats.physical}</div>
              <div className="text-sm text-green-300">Physical</div>
            </div>
            <div className="glass-effect rounded-xl p-4 text-center">
              <DollarSign className="w-6 h-6 text-gray-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{stats.financial}</div>
              <div className="text-sm text-gray-300">Financial</div>
            </div>
            <div className="glass-effect rounded-xl p-4 text-center">
              <Target className="w-6 h-6 text-red-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{stats.challenges}</div>
              <div className="text-sm text-red-300">Challenges</div>
            </div>
            <div className="glass-effect rounded-xl p-4 text-center">
              <Building className="w-6 h-6 text-white mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{stats.office}</div>
              <div className="text-sm text-white">Office</div>
            </div>
          </motion.div>
          )}

          {/* Routes */}
          <Suspense fallback={<div className="glass-effect rounded-2xl p-6 text-gray-300">Loading...</div>}>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/auth" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage onAuthenticated={setUser} setAuthLoading={setAuthLoading} />} />
            <Route path="/dashboard" element={<ProtectedRoute user={user} loading={authLoading}><DashboardPage /></ProtectedRoute>} />
            <Route path="/accept-invite" element={<AcceptInvitePage />} />
            <Route path="/activities" element={<ProtectedRoute user={user} loading={authLoading}><ActivitiesPage state={{ activities, filteredActivities, filters, setFilters, showForm, setShowForm, openMetricsModal, addActivity, loadingActivities, activitiesError }} /></ProtectedRoute>} />
            <Route path="/integrations" element={<ProtectedRoute user={user} loading={authLoading}><IntegrationsPage /></ProtectedRoute>} />
            <Route path="/team" element={<ProtectedRoute user={user} loading={authLoading}><TeamPage /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute user={user} loading={authLoading}><NotificationsPage /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute user={user} loading={authLoading}><SettingsPage /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>

          {/* Action Bar moved into ActivitiesPage */}

          {/* Main Content handled by routes */}

          {/* Metrics Modal remains global */}
          {user && (
          <MetricsModal
            activity={selectedActivity}
            isOpen={showMetricsModal}
            onClose={() => {
              setShowMetricsModal(false);
              setSelectedActivity(null);
            }}
            onUpdate={updateMetrics}
          />
          )}
        <Toaster />
      </Container>
      </BrowserRouter>
    </>
  );
}

export default App;