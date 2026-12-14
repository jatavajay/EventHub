import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';
import { Calendar, MapPin, User, Download, ArrowLeft, Video, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const TicketConfirmation: React.FC = () => {
  const { ticketId } = useParams<{ ticketId: string }>();
  const { profile } = useAuth();
  const [ticket, setTicket] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const ticketRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchTicket();
  }, [ticketId]);

  const fetchTicket = async () => {
    if (!ticketId) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('tickets')
        .select(`
          id, booked_at, purchase_price, status,
          events(id, title, date_time, venue, organizer_name, banner_url, description, promo_video_url)
        `)
        .eq('id', ticketId)
        .single();

      if (error) throw error;
      setTicket(data);
    } catch (err) {
      console.error(err);
      toast.error('Could not load ticket');
    }
    setLoading(false);
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
    </div>
  );

  if (!ticket) return (
    <div className="min-h-screen flex items-center justify-center text-gray-500">
      Ticket not found
    </div>
  );

  const event = ticket.events;
  const qrData = JSON.stringify({
    ticketId: ticket.id,
    eventId: event?.id,
    attendee: profile?.name,
    email: profile?.email,
    bookedAt: ticket.booked_at,
  });

  const joinUrl = event?.promo_video_url || null;

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      {/* Back link - hidden on print */}
      <div className="max-w-lg mx-auto mb-4 print:hidden">
        <Link to="/dashboard" className="flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
      </div>

      {/* Success banner */}
      <div className="max-w-lg mx-auto mb-6 bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3 print:hidden">
        <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
        <div>
          <p className="font-semibold text-green-800">Booking Confirmed!</p>
          <p className="text-sm text-green-600">Your ticket has been booked successfully.</p>
        </div>
      </div>

      {/* Ticket Card */}
      <div ref={ticketRef} className="max-w-lg mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Event banner */}
        <div className="relative h-40">
          <img
            src={event?.banner_url || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80'}
            alt={event?.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4">
            <h1 className="text-white font-bold text-xl leading-tight">{event?.title}</h1>
            <p className="text-white/80 text-sm">by {event?.organizer_name}</p>
          </div>
        </div>

        {/* Ticket details */}
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            {/* Left: event info */}
            <div className="space-y-3 flex-1">
              <div className="flex items-center gap-2 text-gray-600 text-sm">
                <Calendar className="w-4 h-4 text-blue-500" />
                {event?.date_time
                  ? format(new Date(event.date_time), 'EEE, MMM dd yyyy • hh:mm a')
                  : 'Date TBD'}
              </div>
              <div className="flex items-center gap-2 text-gray-600 text-sm">
                <MapPin className="w-4 h-4 text-blue-500" />
                {event?.venue}
              </div>
              <div className="flex items-center gap-2 text-gray-600 text-sm">
                <User className="w-4 h-4 text-blue-500" />
                {profile?.name}
              </div>

              <div className="pt-2 border-t border-dashed border-gray-200">
                <p className="text-xs text-gray-400 mb-1">Ticket ID</p>
                <p className="text-xs font-mono text-gray-600 break-all">{ticket.id}</p>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400">Amount Paid</p>
                  <p className="font-bold text-gray-900 text-lg">
                    {ticket.purchase_price > 0 ? `₹${ticket.purchase_price}` : 'Free'}
                  </p>
                </div>
                <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                  ticket.status === 'confirmed'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                }`}>
                  {ticket.status?.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Right: QR code */}
            <div className="flex flex-col items-center gap-2 flex-shrink-0">
              <div className="p-3 bg-white border-2 border-gray-100 rounded-xl shadow-sm">
                <QRCodeSVG
                  value={qrData}
                  size={110}
                  level="H"
                  includeMargin={false}
                  fgColor="#1e40af"
                />
              </div>
              <p className="text-xs text-gray-400 text-center">Scan at entry</p>
            </div>
          </div>

          {/* Join link for online events */}
          {joinUrl && (
            <a
              href={joinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition-colors"
            >
              <Video className="w-5 h-5" />
              Join Online Session
            </a>
          )}

          {/* Actions */}
          <div className="mt-4 flex gap-3 print:hidden">
            <button
              onClick={handlePrint}
              className="flex-1 flex items-center justify-center gap-2 border border-gray-300 text-gray-700 py-2.5 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium"
            >
              <Download className="w-4 h-4" />
              Save / Print
            </button>
            <Link
              to={`/event/${event?.id}`}
              className="flex-1 flex items-center justify-center gap-2 border border-blue-200 text-blue-600 py-2.5 rounded-xl hover:bg-blue-50 transition-colors text-sm font-medium"
            >
              View Event
            </Link>
          </div>
        </div>
      </div>

      {/* Print styles */}
      <style>{`
        @media print {
          body { background: white; }
          .print\\:hidden { display: none !important; }
        }
      `}</style>
    </div>
  );
};

export default TicketConfirmation;
