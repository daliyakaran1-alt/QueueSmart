import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Calendar, ChevronDown, ChevronLeft, ChevronRight, Eye, XCircle, Clock, Building2, Bell } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useAdminBusiness, useBusinessBookings } from '../../services/queries';
import { socketService } from '../../services/socket';
import { format } from 'date-fns';



const statusStyles: Record<string, string> = {
  ACTIVE: 'bg-emerald-50 text-status-success border-emerald-100',
  UPCOMING: 'bg-blue-50 text-blue-600 border-blue-100',
  PAST: 'bg-cream-50 text-warmgrey-500 border-cream-200',
  CANCELLED: 'bg-red-50 text-status-error border-red-100',
};

export const BookingsManagement = () => {
  const adminData = JSON.parse(localStorage.getItem('queuesmart_admin') || '{}');
  const { data: business, isLoading: isBusinessLoading } = useAdminBusiness(adminData.id);
  const { data: bookings = [], isLoading: isBookingsLoading } = useBusinessBookings(business?.id || '');
  const queryClient = useQueryClient();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (business?.id) {
      socketService.joinQueue(business.id);
      socketService.onQueueUpdate((data: any) => {
        queryClient.invalidateQueries({ queryKey: ['bookings', 'business', business.id] });
        if (data?.type === 'new_booking') {
          const name = data.booking?.user?.name || data.booking?.service?.name || 'New';
          setToastMessage(`🔔 New booking received from ${name}!`);
          setTimeout(() => setToastMessage(null), 4000);
        }
      });
      return () => {
        socketService.leaveQueue(business.id);
        socketService.offQueueUpdate();
      };
    }
  }, [business?.id, queryClient]);

  if (isBusinessLoading || isBookingsLoading) {
    return <div className="text-warmgrey-500 animate-pulse p-6">Loading bookings data...</div>;
  }

  if (!business) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white border border-cream-200 border-dashed rounded-2xl text-center">
        <Building2 size={48} className="text-warmgrey-300 mb-4" />
        <h3 className="text-xl font-playfair font-bold text-charcoal-900 mb-2">Business Profile Required</h3>
        <p className="text-warmgrey-500 text-sm mb-6 max-w-sm">Set up your Business Profile first to manage bookings.</p>
        <a href="/admin/dashboard" className="px-6 py-3 bg-charcoal-900 text-white font-bold rounded-xl hover:bg-black transition-colors shadow-md text-sm uppercase tracking-widest">Go to Dashboard & Set Up</a>
      </div>
    );
  }

  const filtered = bookings.filter((b: any) => {
    const matchSearch = b.user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) || b.token?.includes(searchQuery) || b.service?.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === 'all' || b.status === statusFilter.toUpperCase();
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* New Booking Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-5 py-3 rounded-xl flex items-center gap-3 shadow-md"
          >
            <Bell size={18} className="text-emerald-600 shrink-0" />
            <span className="font-medium text-sm flex-1">{toastMessage}</span>
            <button onClick={() => setToastMessage(null)} className="text-emerald-400 hover:text-emerald-600"><XCircle size={16} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-playfair font-bold text-charcoal-900">Bookings Management</h1>
          <p className="text-sm text-warmgrey-500">View and manage all customer bookings.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-3 text-warmgrey-500" size={18} />
          <input type="text" placeholder="Search by name, token, or service..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-cream-200 pl-11 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-gold-400 transition-colors" />
        </div>
        <div className="flex gap-2">
          {['all', 'active', 'upcoming', 'past', 'cancelled'].map(status => (
            <button key={status} onClick={() => setStatusFilter(status)}
              className={`px-3 py-2 rounded-lg text-xs font-bold capitalize transition-all ${statusFilter === status ? 'bg-burgundy-500 text-white shadow-md' : 'bg-white border border-cream-200 text-warmgrey-500 hover:border-gold-400'}`}>
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-cream-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-cream-100 text-[10px] font-bold text-warmgrey-500 uppercase tracking-widest bg-cream-50">
                <th className="py-4 px-5">Token</th>
                <th className="py-4 px-5">Customer</th>
                <th className="py-4 px-5">Service</th>
                <th className="py-4 px-5">Date & Time</th>
                <th className="py-4 px-5">Amount</th>
                <th className="py-4 px-5">Status</th>
                <th className="py-4 px-5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-50">
              {filtered.map((booking: any, i: number) => (
                <motion.tr key={booking.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                  className="hover:bg-cream-50/50 transition-colors group">
                  <td className="py-4 px-5">
                    <span className="font-bebas text-lg text-burgundy-600">#{booking.token}</span>
                  </td>
                  <td className="py-4 px-5">
                    <p className="font-semibold text-charcoal-900 text-sm">{booking.user?.name}</p>
                    <p className="text-[11px] text-warmgrey-500">{booking.user?.phone}</p>
                  </td>
                  <td className="py-4 px-5 text-sm text-charcoal-900 font-medium">{booking.service?.name}</td>
                  <td className="py-4 px-5">
                    <p className="text-sm font-semibold text-charcoal-900">{format(new Date(booking.date), 'dd MMM yyyy')}</p>
                    <p className="text-[11px] text-warmgrey-500">{booking.time}</p>
                  </td>
                  <td className="py-4 px-5 font-semibold text-sm">₹{booking.service?.price}</td>
                  <td className="py-4 px-5">
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border uppercase ${statusStyles[booking.status]}`}>
                      {booking.status}
                    </span>
                  </td>
                  <td className="py-4 px-5">
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 text-warmgrey-500 hover:text-burgundy-500 hover:bg-cream-50 rounded-lg transition-colors"><Eye size={16} /></button>
                      <button className="p-2 text-warmgrey-500 hover:text-status-error hover:bg-red-50 rounded-lg transition-colors"><XCircle size={16} /></button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-cream-100 flex justify-between items-center">
          <span className="text-xs text-warmgrey-500">Showing {filtered.length} of {bookings.length} bookings</span>
          <div className="flex gap-1">
            <button className="w-8 h-8 rounded-lg bg-cream-50 flex items-center justify-center text-warmgrey-500 hover:bg-cream-100"><ChevronLeft size={16} /></button>
            <button className="w-8 h-8 rounded-lg bg-burgundy-500 text-white flex items-center justify-center text-sm font-bold">1</button>
            <button className="w-8 h-8 rounded-lg bg-cream-50 flex items-center justify-center text-warmgrey-500 hover:bg-cream-100 text-sm">2</button>
            <button className="w-8 h-8 rounded-lg bg-cream-50 flex items-center justify-center text-warmgrey-500 hover:bg-cream-100"><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>
    </div>
  );
};
