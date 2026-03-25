import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, MapPin, Activity, CheckCircle, XCircle, ChevronRight, X, CalendarSearch } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useMyBookings, useCancelBooking } from '../../services/queries';
import { socketService } from '../../services/socket';
import { useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';

export const MyBookings = () => {
  const [activeTab, setActiveTab] = useState<'active' | 'upcoming' | 'past'>('active');
  const [showCancelModal, setShowCancelModal] = useState<string | null>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const currentUser = JSON.parse(localStorage.getItem('queuesmart_user') || '{}');
  const { data: bookings = [], isLoading } = useMyBookings(currentUser.id);
  const { mutate: cancelBooking, isPending: isCancelling } = useCancelBooking();

  // Real-time socket listener for booking updates from admin
  useEffect(() => {
    if (currentUser.id) {
      socketService.joinUser(currentUser.id);
      
      socketService.onBookingUpdate(() => {
        queryClient.invalidateQueries({ queryKey: ['bookings', 'my', currentUser.id] });
      });

      socketService.onNotification(() => {
        queryClient.invalidateQueries({ queryKey: ['notifications', currentUser.id] });
      });

      return () => {
        socketService.offBookingUpdate();
        socketService.offNotification();
      };
    }
  }, [currentUser.id, queryClient]);

  // Auto-categorize bookings based on their status (already synced by backend)
  const filteredBookings = bookings.filter((b: any) => {
     if (activeTab === 'past') return b.status === 'PAST' || b.status === 'CANCELLED';
     return b.status === activeTab.toUpperCase();
  });

  const handleCancelClick = () => {
     if (showCancelModal) {
        cancelBooking(showCancelModal, {
           onSuccess: () => setShowCancelModal(null)
        });
     }
  };

  const formatBookingTime = (time: string) => {
    if (!time) return '';
    const [h, m] = time.split(':');
    const hh = parseInt(h);
    return `${hh % 12 || 12}:${m} ${hh >= 12 ? 'PM' : 'AM'}`;
  };

  const renderBookingCard = (booking: any) => {
     const isActive = booking.status === 'ACTIVE';
     const businessName = booking.business?.name || 'Business';
     const serviceName = booking.service?.name || 'Service';
     const serviceImage = booking.service?.image || booking.business?.images ? 
       (() => { try { const imgs = JSON.parse(booking.business?.images || '[]'); return imgs[0]; } catch { return null; } })()
       : null;
     const imageSrc = serviceImage || 'https://images.unsplash.com/photo-1521590832167-7bfcfaa6362f?w=400';
     const tokenDisplay = booking.token ? booking.token.replace('QS-', '') : '—';
     const bookingDate = booking.date ? format(new Date(booking.date), 'dd MMM yyyy') : '';
     const bookingTime = formatBookingTime(booking.time);
     
     return (
        <motion.div 
           initial={{ opacity: 0, scale: 0.95 }}
           animate={{ opacity: 1, scale: 1 }}
           exit={{ opacity: 0, scale: 0.95 }}
           key={booking.id}
           className={`bg-white rounded-2xl p-5 mb-4 shadow-warm relative overflow-hidden transition-all duration-300 hover:shadow-warm-hover ${isActive ? 'border-2 border-emerald-400/30' : 'border border-cream-200'}`}
        >
           {/* Active Indicator Strip */}
           {isActive && (
              <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-status-live" />
           )}

           <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                 <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                    <img src={imageSrc} alt={businessName} className="w-full h-full object-cover" />
                 </div>
                 <div>
                    <h3 className="font-playfair font-bold text-charcoal-900 leading-tight">{businessName}</h3>
                    <p className="text-xs text-warmgrey-500 font-medium">{serviceName}</p>
                 </div>
              </div>
              <div className="text-right">
                 <p className="text-[10px] uppercase font-bold tracking-widest text-warmgrey-500 mb-0.5 mt-1 text-center">Token</p>
                 <div className="w-10 h-10 bg-cream-50 rounded-xl flex items-center justify-center font-bebas text-2xl text-burgundy-600 shadow-sm border border-cream-200">
                    {tokenDisplay}
                 </div>
              </div>
           </div>

           <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="flex items-center gap-2 text-sm text-charcoal-900 bg-cream-50 px-3 py-2 rounded-lg">
                 <Calendar className="text-burgundy-500 w-4 h-4" />
                 <span className="font-semibold">{bookingDate}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-charcoal-900 bg-cream-50 px-3 py-2 rounded-lg">
                 <Clock className="text-burgundy-500 w-4 h-4" />
                 <span className="font-semibold">{bookingTime}</span>
              </div>
           </div>

           {isActive && (
              <div className="mb-5 bg-emerald-50 border border-emerald-100 p-3 rounded-xl flex items-center gap-3">
                 <div className="relative flex h-3 w-3 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-status-live"></span>
                 </div>
                 <div className="flex-1">
                    <p className="text-xs font-semibold text-emerald-800 uppercase tracking-widest leading-none mb-1">It's Your Turn</p>
                    <p className="text-sm font-medium text-emerald-700 leading-none">Please proceed to the counter</p>
                 </div>
                 <button 
                    onClick={() => navigate('/app/queue')}
                    className="shrink-0 bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 hover:bg-emerald-700 transition"
                 >
                    <Activity size={14} /> Tracker
                 </button>
              </div>
           )}

           <div className="flex gap-2">
              {booking.status === 'PAST' || booking.status === 'CANCELLED' ? (
                 <button onClick={() => navigate(`/app/business/${booking.businessId}`)} className="flex-1 py-2.5 bg-cream-50 text-charcoal-900 font-medium rounded-xl text-sm border border-cream-200 hover:bg-cream-100 transition-colors">
                    Rebook
                 </button>
              ) : (
                 <>
                    <button 
                       onClick={() => setShowCancelModal(booking.id)}
                       className="flex-1 py-2.5 bg-white text-red-500 font-medium rounded-xl text-sm border border-cream-200 hover:bg-red-50 transition-colors"
                    >
                       Cancel
                    </button>
                    <button 
                       onClick={() => navigate(`/app/business/${booking.businessId}`)}
                       className="flex-1 py-2.5 bg-gold-50 text-gold-600 font-medium rounded-xl text-sm border border-gold-200 hover:bg-gold-100 transition-colors"
                    >
                       Reschedule
                    </button>
                 </>
              )}
           </div>
        </motion.div>
     );
  };

  return (
    <div className="w-full">
       <div className="mb-6 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-playfair font-bold text-charcoal-900 mb-1">My Bookings</h1>
            <p className="text-warmgrey-500">Manage your appointments and queue positions.</p>
          </div>
       </div>

       {/* Tabs */}
       <div className="flex p-1 bg-cream-100/80 rounded-2xl mb-6 relative">
          {['active', 'upcoming', 'past'].map((tab) => (
             <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`flex-1 py-2.5 text-sm font-semibold capitalize z-10 transition-colors duration-300 ${
                   activeTab === tab ? 'text-charcoal-900' : 'text-warmgrey-500 hover:text-charcoal-900'
                }`}
             >
                {tab}
                {tab === 'active' && activeTab !== 'active' && bookings.some((b: any) => b.status === 'ACTIVE') && (
                   <span className="inline-block w-2 h-2 rounded-full bg-status-live ml-1.5"></span>
                )}
             </button>
          ))}
          <motion.div
             className="absolute top-1 bottom-1 w-[calc(33.33%-2px)] bg-white rounded-xl shadow-sm z-0"
             animate={{
                left: activeTab === 'active' ? '4px' : activeTab === 'upcoming' ? 'calc(33.33% + 2px)' : 'calc(66.66%)'
             }}
             transition={{ type: "spring", stiffness: 300, damping: 30 }}
          />
       </div>

       {/* Booking List */}
       <div className="min-h-[400px]">
          {isLoading ? (
             <div className="flex justify-center p-12"><div className="w-8 h-8 border-4 border-cream-200 border-t-burgundy-500 rounded-full animate-spin"></div></div>
          ) : (
             <AnimatePresence mode="popLayout">
                {filteredBookings.length > 0 ? (
                filteredBookings.map(renderBookingCard)
             ) : (
                <motion.div 
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   exit={{ opacity: 0 }}
                   className="w-full py-20 flex flex-col items-center justify-center text-center bg-white rounded-3xl border border-cream-200 border-dashed"
                >
                   <div className="w-20 h-20 bg-cream-50 rounded-full flex items-center justify-center mb-4 text-warmgrey-500 shrink-0">
                      <CalendarSearch size={32} />
                   </div>
                   <h3 className="text-xl font-playfair font-bold text-charcoal-900 mb-2">No {activeTab} bookings</h3>
                   <p className="text-warmgrey-500 mb-6 px-4">You don't have any {activeTab} queue reservations at the moment.</p>
                   {activeTab !== 'past' && (
                      <button onClick={() => navigate('/app')} className="btn-primary py-3 px-6 text-sm">
                         Find a Business
                      </button>
                   )}
                </motion.div>
             )}
          </AnimatePresence>
          )}
       </div>

       {/* Cancel Modal */}
       <AnimatePresence>
          {showCancelModal && (
             <>
                <motion.div
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   exit={{ opacity: 0 }}
                   className="fixed inset-0 bg-charcoal-900/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center"
                   onClick={() => setShowCancelModal(null)}
                />
                <motion.div
                   initial={{ y: "100%" }}
                   animate={{ y: 0 }}
                   exit={{ y: "100%" }}
                   transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                   className="fixed bottom-0 sm:bottom-auto w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl z-50 overflow-hidden"
                >
                   <div className="flex justify-between items-center mb-4">
                      <h3 className="text-2xl font-playfair font-bold text-charcoal-900 text-red-600">Cancel Booking</h3>
                      <button onClick={() => setShowCancelModal(null)} className="p-2 bg-cream-50 hover:bg-cream-100 rounded-full text-warmgrey-500">
                         <X size={20} />
                      </button>
                   </div>
                   <p className="text-warmgrey-500 mb-6 text-sm">Are you sure you want to cancel? This action will forfeit your token position. Others in the queue will move up.</p>
                   
                   <div className="space-y-3">
                      <button disabled={isCancelling} className="w-full bg-red-500 hover:bg-red-600 text-white font-medium py-4 rounded-xl shadow-md transition-colors flex justify-center items-center" onClick={handleCancelClick}>
                         {isCancelling ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Yes, Cancel Queue"}
                      </button>
                      <button className="w-full bg-cream-50 hover:bg-cream-100 text-charcoal-900 border border-cream-200 font-medium py-4 rounded-xl transition-colors" onClick={() => setShowCancelModal(null)}>
                         Keep My Wait
                      </button>
                   </div>
                </motion.div>
             </>
          )}
       </AnimatePresence>
    </div>
  );
};
