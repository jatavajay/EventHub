import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Ticket, Search, MapPin, Clock, LogOut, User, Settings } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const UserDashboard: React.FC = () => {
  const { profile, signOut } = useAuth();
  const [upcomingEvents, setUpcomingEvents] = useState<any[]>([]);
  const [myTickets, setMyTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'browse' | 'tickets'>('browse');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [eventsRes, ticketsRes] = await Promise.all([
        supabase
          .from('events')
          .select('id,title,description,date_time,venue,ticket_price,ticket_type,banner_url,status,custom_category,organizer_name')
          .eq('status', 'upcoming')
          .order('date_time', { ascending: true })
          .limit(20),
        supabase
          .from('tickets')
          .select('id,booked_at,purchase_price,status,events(id,title,date_time,venue,banner_url,organizer_name)')
          .eq('user_id', profile?.id)
          .order('booked_at', { ascending: false })
      ]);

      setUpcomingEvents(eventsRes.data ?? []);
      setMyTickets(ticketsRes.data ?? []);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const filteredEvents = upcomingEvents.filter(e =>
    e.title?.toLowerCase().includes(search.toLowerCase()) ||
    e.venue?.toLowerCase().includes(search.toLowerCase()) ||
    e.custom_category?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-blue-600">EventHub</Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600 hidden sm:block">Hi, {profile?.name} 👋</span>
            <Link to="/settings" className="p-2 text-gray-500 hover:text-blue-600 transition-colors">
              <Settings className="w-5 h-5" />
            </Link>
            <button onClick={handleSignOut} className="p-2 text-gray-500 hover:text-red-600 transition-colors">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-full"><Calendar className="w-6 h-6 text-blue-600" /></div>
            <div>
              <p className="text-sm text-gray-500">Upcoming Events</p>
              <p className="text-2xl font-bold text-gray-900">{upcomingEvents.length}</p>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-full"><Ticket className="w-6 h-6 text-green-600" /></div>
            <div>
              <p className="text-sm text-gray-500">My Tickets</p>
              <p className="text-2xl font-bold text-gray-900">{myTickets.length}</p>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4 col-span-2 md:col-span-1">
            <div className="p-3 bg-purple-100 rounded-full"><User className="w-6 h-6 text-purple-600" /></div>
            <div>
              <p className="text-sm text-gray-500">Role</p>
              <p className="text-2xl font-bold text-gray-900 capitalize">{profile?.role}</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b">
          <button
            onClick={() => setActiveTab('browse')}
            className={`pb-3 px-4 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'browse' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Browse Events
          </button>
          <button
            onClick={() => setActiveTab('tickets')}
            className={`pb-3 px-4 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'tickets' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            My Tickets {myTickets.length > 0 && <span className="ml-1 bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">{myTickets.length}</span>}
          </button>
        </div>

        {activeTab === 'browse' && (
          <>
            {/* Search */}
            <div className="relative mb-6">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search events by name, venue, or category..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {loading ? (
              <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" /></div>
            ) : filteredEvents.length === 0 ? (
              <div className="text-center py-16 text-gray-500">No events found</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredEvents.map(event => (
                  <div key={event.id} className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                    <img
                      src={event.banner_url || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80'}
                      alt={event.title}
                      className="w-full h-40 object-cover"
                    />
                    <div className="p-4">
                      <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                        {event.custom_category || 'General'}
                      </span>
                      <h3 className="font-bold text-gray-900 mt-2 mb-1 line-clamp-2">{event.title}</h3>
                      <div className="space-y-1 text-sm text-gray-500 mb-3">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {format(new Date(event.date_time), 'MMM dd, yyyy • hh:mm a')}
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {event.venue}
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-gray-900">
                          {event.ticket_price > 0 ? `₹${event.ticket_price}` : 'Free'}
                        </span>
                        <Link
                          to={`/event/${event.id}`}
                          className="bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          View & Book
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'tickets' && (
          <div className="space-y-4">
            {loading ? (
              <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" /></div>
            ) : myTickets.length === 0 ? (
              <div className="text-center py-16">
                <Ticket className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 mb-4">You haven't booked any tickets yet</p>
                <button onClick={() => setActiveTab('browse')} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                  Browse Events
                </button>
              </div>
            ) : (
              myTickets.map(ticket => (
                <div key={ticket.id} className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
                  <img
                    src={ticket.events?.banner_url || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=200&q=80'}
                    alt={ticket.events?.title}
                    className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 truncate">{ticket.events?.title}</h3>
                    <div className="text-sm text-gray-500 mt-1 space-y-0.5">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {ticket.events?.date_time ? format(new Date(ticket.events.date_time), 'MMM dd, yyyy • hh:mm a') : 'TBD'}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {ticket.events?.venue}
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      ticket.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                      ticket.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {ticket.status}
                    </span>
                    <p className="text-sm font-bold text-gray-900 mt-1">
                      {ticket.purchase_price > 0 ? `₹${ticket.purchase_price}` : 'Free'}
                    </p>
                    <Link to={`/event/${ticket.events?.id}`} className="text-xs text-blue-600 hover:underline mt-1 block">
                      View Event →
                    </Link>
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

export default UserDashboard;
