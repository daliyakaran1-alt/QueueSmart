import React, { useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Clock, UserX, RotateCcw, DollarSign, Download, Calendar } from 'lucide-react';
import gsap from 'gsap';
import { useAdminBusiness, useBusinessBookings } from '../../services/queries';

export const BusinessAnalytics = () => {
  const chartRef = useRef<HTMLDivElement>(null);
  
  const adminData = JSON.parse(localStorage.getItem('queuesmart_admin') || '{}');
  const { data: business, isLoading: isBusinessLoading } = useAdminBusiness(adminData.id);
  const { data: bookings = [], isLoading: isBookingsLoading } = useBusinessBookings(business?.id || '');

  // ---- REAL DATA AGGREGATION ----
  const analytics = useMemo(() => {
     if (!bookings.length) return null;

     const total = bookings.length;
     const cancelled = bookings.filter((b: any) => b.status === 'CANCELLED').length;
     const cancelRate = Math.round((cancelled / total) * 100);
     
     // Calculate Revenue
     const revenue = bookings.reduce((sum: number, b: any) => sum + (b.status !== 'CANCELLED' && b.service?.price ? b.service.price : 0), 0);

     // Popular Services
     const serviceCounts: Record<string, { count: number, name: string }> = {};
     bookings.forEach((b: any) => {
        if (!b.service) return;
        if (!serviceCounts[b.service.id]) serviceCounts[b.service.id] = { count: 0, name: b.service.name };
        serviceCounts[b.service.id].count++;
     });
     const popularServices = Object.values(serviceCounts)
        .sort((a, b) => b.count - a.count)
        .slice(0, 4)
        .map(s => ({
           name: s.name,
           percent: Math.round((s.count / total) * 100),
           color: ['bg-burgundy-500', 'bg-gold-500', 'bg-status-success', 'bg-blue-500'][Math.floor(Math.random()*4)]
        }));

     // Peak Hours (0-23)
     const hours = new Array(24).fill(0);
     bookings.forEach((b: any) => {
        const h = new Date(b.createdAt).getHours();
        hours[h]++;
     });
     // Map to 9AM - 6PM for display
     const peakHours = [];
     for(let i = 9; i <= 18; i++) {
        peakHours.push({
           hour: i > 12 ? `${i-12}PM` : `${i === 12 ? 12 : i}AM`,
           count: hours[i]
        });
     }

     // Daily Bookings (Last 14 days)
     const daily = new Array(14).fill(0);
     const now = new Date();
     bookings.forEach((b: any) => {
        const d = new Date(b.createdAt);
        const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 3600 * 24));
        if (diffDays < 14) {
           daily[13 - diffDays]++; // 13 is today, 0 is 14 days ago
        }
     });

     return { total, cancelRate, revenue, popularServices, peakHours, daily };
  }, [bookings]);

  useEffect(() => {
    if (chartRef.current && analytics) {
      gsap.fromTo('.peak-bar', 
         { height: 0 }, 
         { height: (i: number) => `${(analytics.peakHours[i].count / Math.max(...analytics.peakHours.map(p=>p.count), 1)) * 100}%`, duration: 0.8, stagger: 0.08, ease: 'back.out(1.2)' }
      );
    }
  }, [analytics]);

  if (isBusinessLoading || isBookingsLoading) {
     return <div className="text-warmgrey-500 p-8 animate-pulse font-medium tracking-widest uppercase">Aggregating Live Databases...</div>;
  }

  if (!business) {
     return (
       <div className="flex flex-col items-center justify-center py-20 bg-white border border-cream-200 border-dashed rounded-2xl text-center">
         <Calendar size={48} className="text-warmgrey-300 mb-4" />
         <h3 className="text-xl font-playfair font-bold text-charcoal-900 mb-2">Business Profile Required</h3>
         <p className="text-warmgrey-500 text-sm mb-6 max-w-sm">Complete your Business Profile on the Dashboard to start viewing analytics.</p>
         <a href="/admin/dashboard" className="px-6 py-3 bg-charcoal-900 text-white font-bold rounded-xl hover:bg-black transition-colors shadow-md text-sm uppercase tracking-widest">Go to Dashboard & Set Up</a>
       </div>
     );
  }

  // Fallback state if no bookings exist yet
  if (!analytics) {
     return (
        <div className="w-full py-20 bg-white border border-cream-200 border-dashed rounded-2xl flex flex-col items-center justify-center text-center">
           <div className="w-20 h-20 bg-cream-50 rounded-full flex items-center justify-center text-warmgrey-500 mb-4"><Calendar size={32} /></div>
           <h3 className="text-xl font-playfair font-bold text-charcoal-900 mb-2">Awaiting Data</h3>
           <p className="text-warmgrey-500 text-sm">Once bookings start flowing in, real-time analytics will instantly populate here.</p>
        </div>
     )
  }

  const kpiCards = [
    { label: 'Total Bookings', value: analytics.total, icon: <TrendingUp size={20} className="text-burgundy-500" />, trend: 'Live', trendUp: true },
    { label: 'Total Revenue', value: `₹${analytics.revenue.toLocaleString()}`, icon: <DollarSign size={20} className="text-emerald-500" />, trend: 'Live', trendUp: true },
    { label: 'Cancellation Rate', value: `${analytics.cancelRate}%`, icon: <RotateCcw size={20} className="text-status-error" />, trend: 'Live', trendUp: false },
    { label: 'Service Count', value: business.services?.length || 0, icon: <Clock size={20} className="text-gold-500" />, trend: 'Live', trendUp: true },
  ];

  const maxBooking = Math.max(...analytics.daily, 1);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-playfair font-bold text-charcoal-900">Analytics & Reports</h1>
          <p className="text-sm text-warmgrey-500 uppercase tracking-widest mt-1">Live SQLite Feed Link Active</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-burgundy-500 text-white text-sm font-semibold rounded-xl hover:bg-burgundy-600 transition-colors shadow-md">
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((kpi, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-cream-200 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <div className="w-10 h-10 rounded-xl bg-cream-50 flex items-center justify-center">{kpi.icon}</div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${kpi.trendUp ? 'bg-emerald-50 text-status-success' : 'bg-red-50 text-status-error uppercase tracking-widest'}`}>{kpi.trend}</span>
            </div>
            <p className="text-xs font-bold text-warmgrey-500 uppercase tracking-widest mb-1">{kpi.label}</p>
            <h3 className="text-3xl font-bebas text-charcoal-900">{kpi.value}</h3>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Bookings Line Chart */}
        <div className="lg:col-span-2 bg-white border border-cream-200 rounded-2xl p-6 shadow-sm">
          <h3 className="font-playfair font-bold text-lg text-charcoal-900 mb-6">Bookings Trajectory (Last 14 Days)</h3>
          <div className="h-48 flex items-end gap-1">
            {analytics.daily.map((val, i) => (
              <motion.div key={i} initial={{ height: 0 }} animate={{ height: `${(val / maxBooking) * 100}%` }} transition={{ delay: i * 0.03, duration: 0.5 }}
                className="flex-1 bg-burgundy-500/70 hover:bg-burgundy-500 rounded-t transition-colors group relative cursor-pointer min-h-[4px]">
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-charcoal-900 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity font-bold whitespace-nowrap">{val}</div>
              </motion.div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-[9px] text-warmgrey-500 font-bold uppercase tracking-widest"><span>14 Days Ago</span><span>Today</span></div>
        </div>

        {/* Popular Services */}
        <div className="bg-white border border-cream-200 rounded-2xl p-6 shadow-sm">
          <h3 className="font-playfair font-bold text-lg text-charcoal-900 mb-6">Popular Services</h3>
          {analytics.popularServices.length > 0 ? (
             <div className="space-y-4">
               {analytics.popularServices.map((s, i) => (
                 <div key={i}>
                   <div className="flex justify-between text-sm mb-1.5">
                     <span className="font-semibold text-charcoal-900 line-clamp-1 pr-4">{s.name}</span>
                     <span className="font-bold text-warmgrey-500">{s.percent}%</span>
                   </div>
                   <div className="h-2.5 bg-cream-100 rounded-full overflow-hidden w-full">
                     <motion.div initial={{ width: 0 }} animate={{ width: `${s.percent}%` }} transition={{ delay: 0.3 + i * 0.1, duration: 0.8 }}
                       className={`h-full rounded-full ${s.color}`} />
                   </div>
                 </div>
               ))}
             </div>
          ) : (
             <div className="text-xs text-warmgrey-500 text-center py-10">Not enough data to graph service popularity.</div>
          )}
        </div>
      </div>

      {/* Peak Hours */}
      <div ref={chartRef} className="bg-white border border-cream-200 rounded-2xl p-6 shadow-sm">
        <h3 className="font-playfair font-bold text-lg text-charcoal-900 mb-6">Live Peak Hours Heatmap</h3>
        <div className="h-48 flex items-end justify-between gap-1 sm:gap-3 px-2">
          {analytics.peakHours.map((h, i) => {
             const max = Math.max(...analytics.peakHours.map(p=>p.count), 1);
             return (
               <div key={i} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                 <div className="absolute -top-8 bg-charcoal-900 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity font-bold">{h.count}</div>
                 <div className={`peak-bar w-full max-w-[40px] rounded-t-lg transition-colors min-h-[4px] ${h.count >= (max*0.8) ? 'bg-burgundy-500' : h.count >= (max*0.4) ? 'bg-gold-500' : 'bg-cream-200'}`} />
                 <span className="mt-3 text-[9px] sm:text-[10px] font-bold text-warmgrey-500">{h.hour}</span>
               </div>
             );
          })}
        </div>
      </div>
    </div>
  );
};
