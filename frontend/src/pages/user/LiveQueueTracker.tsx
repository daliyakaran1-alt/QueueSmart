import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, RefreshCw, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useQueue, useMyBookings } from '../../services/queries';
import { socketService } from '../../services/socket';
import { useTranslation } from 'react-i18next';

export const LiveQueueTracker = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  
  const currentUser = JSON.parse(localStorage.getItem('queuesmart_user') || '{}');
  const userId = currentUser.id; 
  
  const { data: bookings } = useMyBookings(userId);
  const activeBooking = bookings?.find(b => b.status === 'UPCOMING' || b.status === 'ACTIVE');
  const businessId = activeBooking?.businessId;
  
  const { data: queueData, refetch, isLoading } = useQueue(businessId || '');

  useEffect(() => {
    if (businessId) {
      socketService.joinQueue(businessId);
      socketService.onQueueUpdate(() => {
        refetch();
      });
      return () => {
        socketService.leaveQueue(businessId);
        socketService.offQueueUpdate();
      };
    }
  }, [businessId, refetch]);

  if (isLoading) {
    return <div className="p-10 flex justify-center"><div className="w-8 h-8 border-4 border-cream-200 border-t-burgundy-500 rounded-full animate-spin"></div></div>;
  }

  if (!activeBooking || !queueData) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center h-[60vh]">
        <h2 className="text-xl font-playfair font-bold text-charcoal-900 mb-2">No Active Queue</h2>
        <p className="text-warmgrey-500 mb-6">You don't have any active bookings at the moment.</p>
        <button onClick={() => navigate('/app')} className="btn-primary">Browse Services</button>
      </div>
    );
  }

  const currentlyServing = queueData.currentlyServing?.position || 0;
  const myToken = activeBooking.queueEntry?.position || 0;
  
  const myEntryIndex = queueData.waiting.findIndex(e => e.id === activeBooking.queueEntry?.id);
  const peopleAhead = myEntryIndex !== -1 ? myEntryIndex : 0;
  const estMinsRemaining = peopleAhead * (activeBooking.service?.duration || 10);
  
  let qStatus = 'moving';
  if (myToken === currentlyServing) {
    qStatus = 'next';
  } else if (activeBooking.queueEntry?.status === 'SKIPPED') {
    qStatus = 'skipped';
  }

  let themeColor = "burgundy-500";
  let themeLighter = "burgundy-50";
  let message = t('live_queue') || "Relax, you have some time.";
  let pulseColor = "emerald-400";
  let statusBadgeColor = "bg-status-success";

  if (qStatus === 'next') {
    themeColor = "status-success"; 
    themeLighter = "emerald-50";
    message = "You're next! Please proceed to the counter.";
    pulseColor = "emerald-400";
    statusBadgeColor = "bg-status-success";
  } else if (peopleAhead <= 2 && peopleAhead > 0) {
    themeColor = "amber-500";
    themeLighter = "amber-50";
    message = "Start getting ready, almost your turn.";
    pulseColor = "amber-400";
    statusBadgeColor = "bg-status-warning";
  }

  const visibleQueue: number[] = [];
  const startQueue = currentlyServing > 0 ? currentlyServing : 1;
  for (let i = startQueue; i <= Math.max(startQueue + 4, myToken); i++) {
    visibleQueue.push(i);
  }

  return (
    <div className="w-full max-w-lg mx-auto bg-white min-h-[calc(100vh-80px)] md:min-h-0 md:rounded-3xl md:shadow-warm overflow-hidden flex flex-col">
       <div className="bg-cream-50 p-6 relative border-b border-cream-200">
          <div className="flex justify-between items-start mb-6">
             <div>
                <h1 className="text-2xl font-playfair font-bold text-charcoal-900 leading-tight">{activeBooking.business?.name || 'Business'}</h1>
                <p className="text-sm font-medium text-warmgrey-500 flex items-center gap-1 mt-1">
                   <MapPin size={14}/> {activeBooking.business?.address || 'Address'}
                </p>
             </div>
             <div className="flex flex-col items-end">
                <span className="text-[10px] uppercase font-bold tracking-widest text-warmgrey-500 mb-1">{t('your_position') || 'Your Token'}</span>
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bebas text-3xl font-bold border-2
                   ${qStatus === 'next' ? 'bg-status-success text-white border-status-success shadow-[0_0_20px_rgba(74,124,89,0.4)]' : 'bg-white text-burgundy-600 border-burgundy-500/20 shadow-sm'}
                `}>
                   #{myToken}
                </div>
             </div>
          </div>

          <motion.div 
             animate={{ backgroundColor: `var(--tw-colors-${themeLighter})` }}
             className={`p-4 rounded-xl border border-${themeColor}/20 flex items-start gap-4 shadow-sm`}
          >
             <div className="mt-1 relative flex h-4 w-4 shrink-0">
               <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-${pulseColor}`}></span>
               <span className={`relative inline-flex rounded-full h-4 w-4 ${statusBadgeColor}`}></span>
             </div>
             <div>
                <motion.h3 
                   key={message}
                   initial={{ opacity: 0, y: 5 }}
                   animate={{ opacity: 1, y: 0 }}
                   className={`font-semibold text-${themeColor === 'status-success' ? 'emerald-800' : themeColor === 'amber-500' ? 'amber-800' : 'burgundy-800'} mb-1`}
                >
                   {message}
                </motion.h3>
                <p className={`text-sm text-${themeColor === 'status-success' ? 'emerald-700' : themeColor === 'amber-500' ? 'amber-700' : 'burgundy-700'}`}>
                   {t('estimated_wait') || 'Estimated wait time'}: {estMinsRemaining} mins
                </p>
             </div>
          </motion.div>
       </div>

       <div className="flex-1 p-6 bg-[linear-gradient(to_bottom,transparent_0%,rgba(253,246,236,0.5)_100%)] flex flex-col items-center justify-center relative overflow-hidden">
          <div className="text-center mb-10 w-full relative z-10">
             <p className="text-xs uppercase font-bold tracking-widest text-warmgrey-500 mb-2">{t('currently_serving') || 'Currently Serving'}</p>
             <AnimatePresence mode="popLayout">
                <motion.div
                   key={currentlyServing}
                   initial={{ scale: 0.8, opacity: 0, y: 20 }}
                   animate={{ scale: 1, opacity: 1, y: 0 }}
                   exit={{ scale: 1.2, opacity: 0, y: -20 }}
                   transition={{ type: "spring", stiffness: 300, damping: 25 }}
                   className="font-bebas text-7xl text-charcoal-900 inline-block drop-shadow-md"
                >
                   #{currentlyServing}
                </motion.div>
             </AnimatePresence>
          </div>

          <div className="w-full max-w-[280px] relative z-10 mb-8 mx-auto">
             <div className="absolute top-1/2 left-0 right-0 h-1 bg-cream-200 -mt-0.5 rounded-full" />
             <div className="flex justify-between items-center relative">
                <AnimatePresence>
                   {visibleQueue.map((token, index) => {
                      if (visibleQueue.length > 5 && index > 1 && index < visibleQueue.length - 2) {
                         if (index === 2) return <div key="ellipsis" className="bg-white px-2 py-1 text-xs font-bold text-warmgrey-500 z-10">...</div>;
                         return null;
                      }
                      const isServing = token === currentlyServing;
                      const isMe = token === myToken;
                      return (
                         <motion.div
                            layout
                            key={token}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ x: -40, opacity: 0, scale: 0.5 }}
                            transition={{ type: "spring", stiffness: 300, damping: 25 }}
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-md z-10 border-2 transition-colors
                               ${isServing ? 'bg-status-success border-status-success text-white' : 
                                 isMe ? 'bg-burgundy-500 border-burgundy-500 text-white shadow-warm' : 
                                 'bg-white border-cream-200 text-warmgrey-500'}
                            `}
                         >
                            {isServing ? <CheckCircle size={18} /> : token}
                         </motion.div>
                      )
                   })}
                </AnimatePresence>
             </div>
          </div>

          <div className="bg-white rounded-2xl border border-cream-200 p-5 shadow-sm w-full relative z-10">
             <div className="flex justify-between items-center mb-4">
                <span className="font-semibold text-charcoal-900">People ahead of you</span>
                <AnimatePresence mode="popLayout">
                   <motion.span 
                      key={peopleAhead}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="font-bebas text-2xl text-burgundy-600"
                   >
                      {peopleAhead}
                   </motion.span>
                </AnimatePresence>
             </div>
             <button onClick={() => refetch()} className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-burgundy-600 bg-cream-50 hover:bg-cream-100 py-3 rounded-xl transition-colors">
                <RefreshCw size={16} /> Force Refresh Sync
             </button>
          </div>
       </div>
    </div>
  );
};
