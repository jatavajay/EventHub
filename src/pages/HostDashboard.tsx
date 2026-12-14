import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar, Users, DollarSign, Plus, Edit2, Trash2,
  LogOut, Settings, TrendingUp, Eye, Bell
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const HostDashboard: React.FC = () => {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, upcoming: 0, totalTickets: 0, totalRevenue: 0 });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'events' | 'notifications'>('events');
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    if (!profile?.id) return;
    setLoading(true);
    try {
      const [eventsRes, notifRes] = await Promise.all([
        supabase
          .from('events')
          .select('id,title,date_time,venue,status,ticket_price,ticket_limit,custom_category,banner_url,tickets(id,status)')
          .eq('user_id', profile.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('notifications')
          .select('*')
          .eq('user_id', profile.id)
          .order('created_at', { ascending: false })
          .limit(20)
      ]);

      const myEvents = eventsRes.data ?? [];
      setEvents(myEvents);
      setNotifications(notifRes.data ?? []);

      const upcoming = myEvents.filter(e => e.status === 'upcoming').length;
      const totalTickets = myEvents.reduce((sum: number, e: any) =>
        sum + (e.tickets?.filter((t: any) => t.status === 'confirmed').length ?? 0), 0);
      const totalRevenue = myEvents.reduce((sum: number, e: any) =>
        sum + ((e.ticket_price ?? 0) * (e.tickets?.filter((t: any) => t.status === 'confirmed').length ?? 0)), 0);

      setStats({ total: myEvents.length, upcoming, totalTickets, totalRevenue });
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this event?')) return;
    const { error } = await supabase.from('events').delete().eq('id', id);
    if (error) { toast.error('Error deleting event'); return; }
    toast.success('Event deleted');
    setEvents(events.filter(e => e.id !== id));
  };

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out');
  };

  const markNotificationRead = async (id: string) => {
    await supabase.from('notifications').update({ read: true }).eq('id', id);
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-blue-600">EventHub</Link>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600 hidden sm:block">{profile?.name} <span className="text-purple-600 font-medium">(Host)</span></span>
            <button
              onClick={() => setActiveTab('notifications')}
              className="relative p-2 text-gray-500 hover:text-blue-600 transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
            <Link to="/host/settings" className="p-2 text-gray-500 hover:text-blue-600 transition-colors">
              <Settings className="w-5 h-5" />
            </Link>
            <button onClick={handleSignOut} className="p-2 text-gray-500 hover:text-red-600 transition-colors">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Welcome */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Welcome back, {profile?.name}!</h1>
          <p className="text-gray-500 mt-1">Manage your workshops and seminars from here.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Events', value: stats.total, icon: Calendar, color: 'blue' },
            { label: 'Upcoming', value: stats.upcoming, icon: TrendingUp, color: 'green' },
            { label: 'Tickets Sold', value: stats.totalTickets, icon: Users, color: 'yellow' },
            { label: 'Revenue', value: `₹${stats.totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'purple' },
          ].map(stat => (
            <div key={stat.label} className="bg-white rounded-xl shadow-sm p-5">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-${stat.color}-100`}>
                  <stat.icon className={`w-5 h-5 text-${stat.color}-600`} />
                </div>
                <div>
                  <p className="text-xs text-gray-500">{stat.label}</p>
                  <p className="text-xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b">
          {(['events', 'notifications'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 px-4 font-medium text-sm border-b-2 capitalize transition-colors ${
                activeTab === tab ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
              {tab === 'notifications' && unreadCount > 0 && (
                <span className="ml-1 bg-red-100 text-red-700 text-xs px-1.5 py-0.5 rounded-full">{unreadCount}</span>
              )}
            </button>
          ))}
        </div>

        {activeTab === 'events' && (
          <>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Your Events</h2>
              <Link
                to="/admin/events/create"
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                New Event
              </Link>
            </div>

            {loading ? (
              <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" /></div>
            ) : events.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-xl shadow-sm">
                <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 mb-4">You haven't created any events yet</p>
                <Link to="/admin/events/create" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors inline-block">
                  Create Your First Event
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {events.map(event => {
                  const confirmedTickets = event.tickets?.filter((t: any) => t.status === 'confirmed').length ?? 0;
                  return (
                    <div key={event.id} className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
                      <img
                        src={event.banner_url || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=200&q=80'}
                        alt={event.title}
                        className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-bold text-gray-900 truncate">{event.title}</h3>
                            <p className="text-sm text-gray-500 mt-0.5">
                              {event.date_time ? format(new Date(event.date_time), 'MMM dd, yyyy • hh:mm a') : 'TBD'} · {event.venue}
                            </p>
                          </div>
                          <span className={`ml-2 flex-shrink-0 text-xs font-medium px-2 py-1 rounded-full ${
                            event.status === 'upcoming' ? 'bg-blue-100 text-blue-700' :
                            event.status === 'ongoing' ? 'bg-green-100 text-green-700' :
                            event.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {event.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Users className="w-3.5 h-3.5" />
                            {confirmedTickets}/{event.ticket_limit ?? '∞'} tickets
                          </span>
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-3.5 h-3.5" />
                            ₹{((event.ticket_price ?? 0) * confirmedTickets).toLocaleString()} earned
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Link to={`/event/${event.id}`} className="p-2 text-gray-400 hover:text-blue-600 transition-colors" title="View">
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link to={`/admin/events/edit/${event.id}`} className="p-2 text-gray-400 hover:text-yellow-600 transition-colors" title="Edit">
                          <Edit2 className="w-4 h-4" />
                        </Link>
                        <button onClick={() => handleDelete(event.id)} className="p-2 text-gray-400 hover:text-red-600 transition-colors" title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {activeTab === 'notifications' && (
          <div className="space-y-3">
            {notifications.length === 0 ? (
              <div className="text-center py-16 text-gray-500">No notifications yet</div>
            ) : (
              notifications.map(n => (
                <div
                  key={n.id}
                  onClick={() => markNotificationRead(n.id)}
                  className={`bg-white rounded-xl shadow-sm p-4 cursor-pointer transition-all ${
                    !n.read ? 'border-l-4 border-blue-500' : 'opacity-70'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-900">{n.title}</p>
                      <p className="text-sm text-gray-500 mt-0.5">{n.message}</p>
                    </div>
                    <span className="text-xs text-gray-400 ml-4 flex-shrink-0">
                      {format(new Date(n.created_at), 'MMM dd')}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default HostDashboard;
