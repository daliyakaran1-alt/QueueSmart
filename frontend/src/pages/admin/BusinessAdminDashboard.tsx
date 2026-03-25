import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, UserCheck, Clock, UserMinus, ArrowRightCircle, Pause, Play, Megaphone, ChevronRight, Building2, MapPin, Phone, Image as ImageIcon, Briefcase, Settings2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { useAdminBusiness } from '../../services/queries';
import { socketService } from '../../services/socket';

export const BusinessAdminDashboard = () => {
  const queryClient = useQueryClient();
  const [isPaused, setIsPaused] = useState(false);
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);

  // Authenticate Admin Data
  const adminData = JSON.parse(localStorage.getItem('queuesmart_admin') || '{}');
  
  // Real Database Business Lookup
  const { data: business, isLoading: isBusinessLoading, refetch: refetchBusiness } = useAdminBusiness(adminData.id);

  // Queue Queries
  const { data: queueData, refetch: refetchQueue } = useQuery({
    queryKey: ['queue', business?.id],
    queryFn: async () => {
      if (!business?.id) return null;
      const { data } = await api.get(`/queue/${business.id}`);
      return data;
    },
    enabled: !!business?.id,
  });

  useEffect(() => {
    if (business?.id) {
       socketService.joinQueue(business.id);
       socketService.onQueueUpdate(() => {
         refetchQueue();
       });
       return () => {
         socketService.leaveQueue(business.id);
         socketService.offQueueUpdate();
       };
    }
  }, [business?.id, refetchQueue]);

  // Mutations
  const callNextMutation = useMutation({
    mutationFn: async () => await api.post(`/queue/call-next/${business?.id}`),
    onSuccess: () => refetchQueue()
  });

  const markServedMutation = useMutation({
    mutationFn: async (id: string) => await api.patch(`/queue/${id}/served`),
    onSuccess: () => refetchQueue()
  });

  const skipMutation = useMutation({
    mutationFn: async (id: string) => await api.patch(`/queue/${id}/skip`),
    onSuccess: () => refetchQueue()
  });

  // Flow State for Onboarding
  const [onboardForm, setOnboardForm] = useState({ name: '', category: 'Salon & Spa', address: '', city: '', phone: '', image: '' });
  const [isOnboarding, setIsOnboarding] = useState(false);

  const handleCreateBusiness = async (e: React.FormEvent) => {
     e.preventDefault();
     setIsOnboarding(true);
     try {
        await api.post('/businesses', {
           name: onboardForm.name,
           category: onboardForm.category,
           address: onboardForm.address,
           phone: onboardForm.phone,
           images: [onboardForm.image],
           ownerId: adminData.id
        });
        refetchBusiness();
     } catch (err) {
        console.error("Failed to onboard", err);
     } finally {
        setIsOnboarding(false);
     }
  };


  if (isBusinessLoading) {
     return <div className="text-warmgrey-500 animate-pulse p-6">Authenticating Database Connection...</div>;
  }

  // --- MANDATORY BUSINESS ONBOARDING FLOW ---
  if (!business) {
     return (
        <div className="flex flex-col items-center justify-center min-h-[70vh] w-full">
           <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-2xl bg-white border border-cream-200 rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-charcoal-900 p-8 text-center text-white">
                 <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                    <Building2 size={32} className="text-gold-400" />
                 </div>
                 <h2 className="font-playfair font-bold text-3xl mb-2">Welcome, {adminData.name.split(' ')[0]}</h2>
                 <p className="text-white/70 font-sans tracking-wide">Let's set up your Business Profile completely.</p>
              </div>
              
              <form onSubmit={handleCreateBusiness} className="p-8 space-y-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                       <label className="text-xs font-bold text-warmgrey-500 uppercase tracking-widest pl-1">Business Name *</label>
                       <div className="relative">
                          <Briefcase className="absolute left-4 top-3.5 text-stone-400" size={18} />
                          <input required type="text" placeholder="e.g. Luxe Aura Clinic" className="w-full bg-cream-50 border-2 border-stone-200 focus:border-charcoal-900 px-4 py-3 pl-12 rounded-xl focus:outline-none transition-colors font-sans text-charcoal-900" value={onboardForm.name} onChange={(e) => setOnboardForm({...onboardForm, name: e.target.value})} />
                       </div>
                    </div>

                    <div className="space-y-1">
                       <label className="text-xs font-bold text-warmgrey-500 uppercase tracking-widest pl-1">Category *</label>
                       <div className="relative">
                          <Settings2 className="absolute left-4 top-3.5 text-stone-400" size={18} />
                          <select required className="w-full bg-cream-50 border-2 border-stone-200 focus:border-charcoal-900 px-4 py-3 pl-12 rounded-xl focus:outline-none transition-colors font-sans text-charcoal-900 appearance-none" value={onboardForm.category} onChange={(e) => setOnboardForm({...onboardForm, category: e.target.value})}>
                            <option value="Salon & Spa">Salon & Spa</option>
                            <option value="Hospitals">Healthcare & Clinic</option>
                            <option value="Banks">Bank & Finance</option>
                            <option value="Govt Offices">Government Office</option>
                          </select>
                       </div>
                    </div>

                    <div className="space-y-1">
                       <label className="text-xs font-bold text-warmgrey-500 uppercase tracking-widest pl-1">Full Address *</label>
                       <div className="relative">
                          <MapPin className="absolute left-4 top-3.5 text-stone-400" size={18} />
                          <input required type="text" placeholder="e.g. 123 Main Street" className="w-full bg-cream-50 border-2 border-stone-200 focus:border-charcoal-900 px-4 py-3 pl-12 rounded-xl focus:outline-none transition-colors font-sans text-charcoal-900" value={onboardForm.address} onChange={(e) => setOnboardForm({...onboardForm, address: e.target.value})} />
                       </div>
                    </div>

                    <div className="space-y-1">
                       <label className="text-xs font-bold text-warmgrey-500 uppercase tracking-widest pl-1">City *</label>
                       <div className="relative">
                          <Building2 className="absolute left-4 top-3.5 text-stone-400" size={18} />
                          <input required type="text" placeholder="e.g. New Delhi" className="w-full bg-cream-50 border-2 border-stone-200 focus:border-charcoal-900 px-4 py-3 pl-12 rounded-xl focus:outline-none transition-colors font-sans text-charcoal-900" value={onboardForm.city} onChange={(e) => setOnboardForm({...onboardForm, city: e.target.value})} />
                       </div>
                    </div>

                    <div className="space-y-1">
                       <label className="text-xs font-bold text-warmgrey-500 uppercase tracking-widest pl-1">Contact Number *</label>
                       <div className="relative">
                          <Phone className="absolute left-4 top-3.5 text-stone-400" size={18} />
                          <input required type="tel" placeholder="Business Phone" className="w-full bg-cream-50 border-2 border-stone-200 focus:border-charcoal-900 px-4 py-3 pl-12 rounded-xl focus:outline-none transition-colors font-sans text-charcoal-900" value={onboardForm.phone} onChange={(e) => setOnboardForm({...onboardForm, phone: e.target.value})} />
                       </div>
                    </div>

                    <div className="space-y-1">
                       <label className="text-xs font-bold text-warmgrey-500 uppercase tracking-widest pl-1">Cover Image (URL) *</label>
                       <div className="relative">
                          <ImageIcon className="absolute left-4 top-3.5 text-stone-400" size={18} />
                          <input required type="url" placeholder="https://..." className="w-full bg-cream-50 border-2 border-stone-200 focus:border-charcoal-900 px-4 py-3 pl-12 rounded-xl focus:outline-none transition-colors font-sans text-charcoal-900" value={onboardForm.image} onChange={(e) => setOnboardForm({...onboardForm, image: e.target.value})} />
                       </div>
                    </div>
                 </div>

                 <button type="submit" disabled={isOnboarding} className="w-full bg-charcoal-900 hover:bg-black text-white px-6 py-4 rounded-xl font-bold tracking-widest uppercase text-sm mt-8 transition-all duration-300 flex justify-center items-center shadow-md disabled:opacity-70">
                   {isOnboarding ? 'Syncing Profile...' : 'Create Live Profile & Initialize'}
                 </button>
              </form>
           </motion.div>
        </div>
     );
  }

  // --- STANDARD DASHBOARD ---
  const queue = queueData ? [...(queueData.currentlyServing ? [queueData.currentlyServing] : []), ...(queueData.waiting || [])] : [];

  const stats = [
    { label: "Bookings Today", value: queueData?.total || "0", trend: "up", color: "text-burgundy-600", bg: "bg-burgundy-50" },
    { label: "Currently Serving", value: queueData?.currentlyServing ? `#${queueData.currentlyServing.position}` : '-', color: "text-gold-600", bg: "bg-gold-50" },
    { label: "People in Queue", value: queueData?.waiting?.length.toString() || "0", color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Avg. Wait Time", value: "12m", color: "text-blue-600", bg: "bg-blue-50" },
  ];

  return (
    <div className="space-y-8 pb-10">
      
      <div className="bg-charcoal-900 rounded-2xl p-6 text-white shadow-lg flex items-center justify-between">
         <div>
            <p className="text-xs uppercase tracking-widest font-bold text-gold-400 mb-1">Your Live Dashboard</p>
            <h1 className="text-3xl font-playfair font-bold">{business.name}</h1>
         </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
         {stats.map((stat, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="bg-white p-6 rounded-2xl border border-cream-200 shadow-sm flex flex-col justify-between">
               <div>
                  <p className="text-xs font-bold text-warmgrey-500 uppercase tracking-widest mb-1">{stat.label}</p>
                  <h3 className={`text-4xl font-bebas ${stat.color}`}>{stat.value}</h3>
               </div>
               <div className="mt-4 flex items-center justify-between">
                  <div className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${stat.bg} ${stat.color}`}>Up vs yesterday</div>
                  <svg className={`w-16 h-6 stroke-current ${stat.color} fill-none`} viewBox="0 0 64 24">
                     <path d="M0 20 L10 12 L20 18 L30 5 L40 15 L50 8 L64 12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
               </div>
            </motion.div>
         ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-burgundy-500 rounded-xl flex items-center justify-center text-white shadow-md">
                     <Users size={22} />
                  </div>
                  <h2 className="text-2xl font-playfair font-bold text-charcoal-900">Live Queue Terminal</h2>
               </div>
               
               <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setIsPaused(!isPaused)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300 border ${isPaused ? 'bg-amber-500 text-white border-amber-500 shadow-md' : 'bg-white text-amber-600 border-amber-500/20 hover:bg-amber-50'}`}
                  >
                    {isPaused ? <Play size={16} fill="currentColor"/> : <Pause size={16} fill="currentColor"/>}
                    {isPaused ? 'Resume' : 'Pause Queue'}
                  </button>
                  <button 
                    onClick={() => callNextMutation.mutate()}
                    disabled={callNextMutation.isPending}
                    className="flex items-center gap-2 px-6 py-2.5 bg-burgundy-500 text-white rounded-xl font-semibold text-sm shadow-md hover:bg-burgundy-600 transform hover:-translate-y-0.5 transition-all disabled:opacity-50"
                  >
                    Call Next Token
                    <ArrowRightCircle size={18} />
                  </button>
               </div>
            </div>

            <div className="bg-white border border-cream-200 rounded-2xl overflow-hidden shadow-sm">
               <div className="p-4 bg-cream-50 border-b border-cream-200 flex items-center justify-between text-xs font-bold text-warmgrey-500 uppercase tracking-widest">
                  <div className="flex gap-12 pl-4"><span>Token & ID</span><span>Service</span></div>
                  <span className="pr-4">Actions</span>
               </div>
               
               <div className="divide-y divide-cream-100 max-h-[600px] overflow-y-auto">
                  <AnimatePresence initial={false}>
                     {queue.map((person: any) => {
                        const isServing = person.status === 'SERVING';
                        return (
                           <motion.div 
                              key={person.id} layout initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 50 }}
                              className={`p-5 flex items-center justify-between group transition-colors ${isServing ? 'bg-burgundy-50/50' : 'hover:bg-cream-50/50'}`}
                           >
                              <div className="flex items-center gap-12">
                                 <div className="flex items-center gap-4 min-w-[120px]">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bebas text-2xl border-2 transition-all duration-500
                                       ${isServing ? 'bg-burgundy-500 border-burgundy-500 text-white shadow-lg' : 'bg-white border-cream-200 text-charcoal-900 group-hover:border-gold-400'}
                                    `}>#{person.position}</div>
                                    <div className="font-bold text-charcoal-900 leading-tight">
                                       <span className="block">{person.booking?.user?.name || 'Walk-in User'}</span>
                                       <span className="text-[10px] uppercase font-bold text-warmgrey-500 tracking-wider">Joined {new Date(person.joinedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                    </div>
                                 </div>
                                 <div className="text-sm font-medium text-warmgrey-500 flex items-center gap-2">
                                    <Clock size={14} className="text-gold-500" />
                                    {person.booking?.service?.name || 'Service'}
                                 </div>
                              </div>

                              <div className="flex items-center gap-2 pr-2">
                                 {isServing ? (
                                    <button onClick={() => markServedMutation.mutate(person.id)} className="flex items-center gap-1.5 px-4 py-2 bg-status-success text-white rounded-lg text-xs font-bold shadow-sm hover:brightness-110 active:scale-95 transition-all">
                                       <UserCheck size={14} /> Mark Served
                                    </button>
                                 ) : (
                                    <>
                                       <button onClick={() => callNextMutation.mutate()} title="Call manually" className="p-2.5 text-warmgrey-500 hover:text-gold-500 hover:bg-gold-50 rounded-lg transition-colors border border-transparent hover:border-gold-100">
                                          <ArrowRightCircle size={18} />
                                       </button>
                                       <button onClick={() => skipMutation.mutate(person.id)} title="Skip to next" className="p-2.5 text-warmgrey-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-colors border border-transparent hover:border-amber-100">
                                          <Clock size={18} />
                                       </button>
                                       <button onClick={() => skipMutation.mutate(person.id)} title="Cancel token" className="p-2.5 text-warmgrey-400 hover:text-status-error hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100">
                                          <UserMinus size={18} />
                                       </button>
                                    </>
                                 )}
                              </div>
                           </motion.div>
                        );
                     })}
                  </AnimatePresence>
                  {queue.length === 0 && (
                     <div className="py-24 text-center">
                        <Users size={48} className="mx-auto text-cream-200 mb-4" />
                        <h3 className="font-playfair text-xl font-bold text-charcoal-900">Queue is Empty</h3>
                        <p className="text-sm text-warmgrey-500">Wait for new bookings to appear live.</p>
                     </div>
                  )}
               </div>
            </div>
         </div>

         <div className="space-y-6">
            <div className="bg-white border border-cream-200 p-6 rounded-2xl shadow-sm">
               <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-gold-400/20 text-gold-600 rounded-xl flex items-center justify-center"><Megaphone size={20} /></div>
                  <h3 className="font-playfair font-bold text-lg text-charcoal-900">Push Notification</h3>
               </div>
               <textarea 
                  className="w-full bg-cream-50 border-2 border-transparent focus:border-gold-400 p-4 rounded-xl focus:outline-none transition-colors font-sans text-sm h-32 resize-none mb-4"
                  placeholder="Type an announcement to broadcast to all users right now..."
                  value={broadcastMessage} onChange={(e) => setBroadcastMessage(e.target.value)}
               />
               <button 
                  onClick={() => setShowBroadcastModal(true)} disabled={!broadcastMessage}
                  className="w-full bg-charcoal-900 text-white font-bold py-3 rounded-xl hover:bg-black transition-colors shadow-md disabled:bg-warmgrey-500/20 disabled:text-warmgrey-500 disabled:shadow-none"
               >Send Broadcast</button>
            </div>
            
            <div className="bg-white border border-cream-200 p-6 rounded-2xl shadow-sm">
               <h3 className="font-playfair font-bold text-lg text-charcoal-900 mb-6 border-b border-cream-100 pb-3">Facility Settings</h3>
               <div className="space-y-5">
                  <div className="flex justify-between items-center">
                     <div><p className="font-semibold text-charcoal-900 text-sm">Automated Self Check-in</p><p className="text-[10px] text-warmgrey-500">Users mark presence via QR scans</p></div>
                     <div className="w-12 h-6 bg-burgundy-500 rounded-full relative p-1 cursor-pointer"><div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div></div>
                  </div>
                  <div className="pt-2">
                     <button className="w-full flex items-center justify-between text-warmgrey-500 hover:text-burgundy-600 transition-colors p-2 -mx-2 hover:bg-cream-50 rounded-lg">
                        <span className="text-sm font-semibold">Generate Monthly Invoice</span><ChevronRight size={18} />
                     </button>
                  </div>
               </div>
            </div>
         </div>
      </div>

      <AnimatePresence>
         {showBroadcastModal && (
            <>
               <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={() => setShowBroadcastModal(false)} className="fixed inset-0 bg-charcoal-900/40 backdrop-blur-sm z-[100]" />
               <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-white rounded-3xl p-8 shadow-2xl z-[101] text-center">
                  <div className="w-20 h-20 bg-status-success/10 text-status-success rounded-full flex items-center justify-center mx-auto mb-6"><Megaphone size={36} /></div>
                  <h3 className="text-2xl font-playfair font-bold text-charcoal-900 mb-2">Notice Distributed</h3>
                  <p className="text-warmgrey-500 text-sm mb-8">All users tracking your queue have been alerted.</p>
                  <button onClick={() => {setShowBroadcastModal(false); setBroadcastMessage("");}} className="w-full btn-primary font-bold py-3">Acknowledge</button>
               </motion.div>
            </>
         )}
      </AnimatePresence>
    </div>
  );
};
