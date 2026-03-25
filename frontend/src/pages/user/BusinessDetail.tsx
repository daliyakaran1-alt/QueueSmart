import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Star, MapPin, Clock, Phone, Globe, ShieldCheck, Heart, UserPlus, Info, CheckCircle2 } from 'lucide-react';
import gsap from 'gsap';
import { useBusiness, useQueue } from '../../services/queries';
import { socketService } from '../../services/socket';
import { useQueryClient } from '@tanstack/react-query';

export const BusinessDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeImage, setActiveImage] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data: business, isLoading } = useBusiness(id || '');
  const { data: queueData } = useQueue(id || '');

  // Setup WebSockets for Realtime Queue
  useEffect(() => {
    if (id) {
      socketService.joinQueue(id);
      socketService.onQueueUpdate(() => {
        queryClient.invalidateQueries({ queryKey: ['queue', id] });
      });
      return () => {
        socketService.leaveQueue(id);
        socketService.offQueueUpdate();
      };
    }
  }, [id, queryClient]);
  
  // Stagger reveal list items
  useEffect(() => {
    gsap.fromTo(
      ".service-item",
      { opacity: 0, x: -20 },
      { opacity: 1, x: 0, duration: 0.5, stagger: 0.1, ease: "power2.out" }
    );
  }, []);

  // Auto-select first service if available
  useEffect(() => {
    if (business?.services?.length && !selectedServiceId) {
      setSelectedServiceId(business.services[0].id);
    }
  }, [business?.services, selectedServiceId]);

  if (isLoading) return <div className="p-8 text-center text-warmgrey-500 animate-pulse min-h-screen flex items-center justify-center">Loading business details...</div>;
  if (!business) return <div className="p-8 text-center text-charcoal-900 min-h-screen flex items-center justify-center font-playfair text-2xl">Business not found.</div>;

  let parsedImages: string[] = [];
  try { parsedImages = JSON.parse(business.images || '[]'); } catch { parsedImages = []; }
  const displayImages = parsedImages.length > 0 ? parsedImages : [
    "https://images.unsplash.com/photo-1521590832167-7bfcfaa6362f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80"
  ];

  const avgServiceDuration = business.services?.[0]?.duration || 15;
  const waitingCount = queueData?.waiting?.length || 0;

  const d = {
    ...business,
    images: displayImages,
    rating: 4.8,
    reviews: 124,
    liveStatus: {
      isOpen: true,
      currentlyServing: queueData?.currentlyServing?.position || 0,
      peopleInQueue: waitingCount,
      estWaitTime: waitingCount * avgServiceDuration
    },
    hours: [
      { day: "Monday", open: "09:00", close: "20:00" },
      { day: "Tuesday", open: "09:00", close: "20:00" },
      { day: "Wednesday", open: "09:00", close: "20:00" },
      { day: "Thursday", open: "09:00", close: "20:00" },
      { day: "Friday", open: "09:00", close: "21:00" },
      { day: "Saturday", open: "10:00", close: "21:00" },
      { day: "Sunday", open: "10:00", close: "18:00" },
    ]
  };

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  let statusBg = "bg-status-success/10 border-status-success/20";
  let statusText = "text-status-success";
  let pulseColor = "bg-emerald-400";
  
  if (d.liveStatus.estWaitTime >= 30) {
    statusBg = "bg-status-error/10 border-status-error/20";
    statusText = "text-status-error";
    pulseColor = "bg-red-400";
  } else if (d.liveStatus.estWaitTime >= 15) {
    statusBg = "bg-status-warning/10 border-status-warning/20";
    statusText = "text-status-warning";
    pulseColor = "bg-amber-400";
  }

  const handleBookService = () => {
    if (selectedServiceId) {
      navigate(`/app/book/${d.id}?serviceId=${selectedServiceId}`);
    } else {
      navigate(`/app/book/${d.id}`);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full pb-24 relative"
    >
       {/* Top Nav Overlay */}
       <div className="fixed top-0 left-0 right-0 z-50 md:sticky md:top-0 px-4 py-4 md:px-0 flex justify-between items-center pointer-events-none">
          <button 
             onClick={() => navigate(-1)}
             className="w-10 h-10 rounded-full bg-white/80 backdrop-blur-md shadow-md flex items-center justify-center text-charcoal-900 pointer-events-auto hover:bg-white transition-colors"
          >
             <ChevronLeft size={24} />
          </button>
          
          <button 
             onClick={() => setIsFavorite(!isFavorite)}
             className={`w-10 h-10 rounded-full bg-white/80 backdrop-blur-md shadow-md flex items-center justify-center pointer-events-auto transition-colors ${
                isFavorite ? 'text-burgundy-500' : 'text-charcoal-900 hover:text-burgundy-500'
             }`}
          >
             <Heart size={20} className={isFavorite ? "fill-burgundy-500" : ""} />
          </button>
       </div>

       {/* Image Gallery Header */}
       <div className="relative h-72 md:h-96 w-full -mt-20 md:mt-0 rounded-b-3xl md:rounded-3xl overflow-hidden mb-6 shadow-warm">
          <AnimatePresence mode="wait">
             <motion.img
                key={activeImage}
                src={d.images[activeImage]}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full h-full object-cover"
             />
          </AnimatePresence>
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-charcoal-900/80 to-transparent"></div>
          
          {/* Image Dots */}
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
             {d.images.map((_: any, i: number) => (
                <button 
                   key={i} 
                   onClick={() => setActiveImage(i)}
                   className={`h-2 rounded-full transition-all duration-300 ${activeImage === i ? 'w-6 bg-white' : 'w-2 bg-white/50'}`}
                />
             ))}
          </div>
       </div>

       {/* Details Header */}
       <div className="px-4 md:px-0 mb-8">
          <div className="flex gap-2 mb-2">
             <span className="px-3 py-1 bg-cream-100 text-charcoal-900 text-xs font-semibold rounded-lg border border-cream-200">
                {d.category}
             </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-playfair font-bold text-charcoal-900 leading-tight mb-3">
             {d.name}
             <ShieldCheck className="inline-block ml-2 text-blue-500 w-6 h-6 md:w-8 md:h-8 align-middle" />
          </h1>
          
          <div className="flex flex-wrap items-center gap-4 text-sm text-warmgrey-500 mb-6 font-medium">
             <div className="flex items-center gap-1.5 text-charcoal-900">
                <Star className="text-gold-500 fill-gold-500 w-4 h-4" />
                <span className="font-bold">{d.rating}</span>
                <span className="text-warmgrey-500 underline">({d.reviews} reviews)</span>
             </div>
             <span className="w-1.5 h-1.5 rounded-full bg-cream-200"></span>
             <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                <span>{d.address}</span>
             </div>
          </div>

          {/* REAL TIME STATUS BANNER */}
          <div className={`w-full p-4 rounded-2xl border ${statusBg} flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm`}>
             <div className="flex items-center gap-3">
               <div className="relative flex h-3 w-3 shrink-0">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${pulseColor}`}></span>
                  <span className={`relative inline-flex rounded-full h-3 w-3 ${statusText.replace('text-', 'bg-')}`}></span>
               </div>
               <div>
                  <h3 className="font-semibold text-charcoal-900 leading-tight mb-0.5">Live Queue Status</h3>
                  <p className="text-xs font-medium text-warmgrey-500">Updates in real-time</p>
               </div>
             </div>
             
             <div className="flex shrink-0 gap-6 w-full sm:w-auto bg-white/50 rounded-xl p-3 items-center justify-around sm:justify-start">
               <div className="text-center">
                  <div className="text-xs text-warmgrey-500 mb-0.5 font-medium uppercase tracking-wider">Serving</div>
                  <div className="font-bebas text-2xl text-charcoal-900">#{d.liveStatus.currentlyServing}</div>
               </div>
               <div className="w-px h-8 bg-black/10"></div>
               <div className="text-center">
                  <div className="text-xs text-warmgrey-500 mb-0.5 font-medium uppercase tracking-wider">In Line</div>
                  <div className="font-bebas text-2xl text-charcoal-900 flex items-center gap-1 justify-center">
                     <UserPlus size={14} className="text-burgundy-500" />
                     {d.liveStatus.peopleInQueue}
                  </div>
               </div>
               <div className="w-px h-8 bg-black/10"></div>
               <div className="text-center">
                  <div className="text-xs text-warmgrey-500 mb-0.5 font-medium uppercase tracking-wider">Est. Wait</div>
                  <div className={`font-bebas text-2xl ${statusText}`}>{d.liveStatus.estWaitTime}m</div>
               </div>
             </div>
          </div>
       </div>

       <div className="px-4 md:px-0 grid md:grid-cols-3 gap-8 mb-8">
          {/* Main Column - Services */}
          <div className="md:col-span-2">
             <h3 className="text-2xl font-playfair font-bold text-charcoal-900 mb-6">Select a Service</h3>
             
             <div className="space-y-4">
                {(d.services || []).map((service) => {
                   const isSelected = selectedServiceId === service.id;
                   return (
                   <div 
                     key={service.id} 
                     onClick={() => setSelectedServiceId(service.id)}
                     className={`service-item bg-white border p-5 rounded-2xl flex justify-between items-center group hover:border-gold-400 hover:shadow-warm transition-all cursor-pointer ${
                       isSelected ? 'border-gold-500 shadow-warm ring-2 ring-gold-500/20' : 'border-cream-200'
                     }`}
                   >
                      <div>
                         <h4 className={`font-semibold text-lg mb-1 transition-colors ${isSelected ? 'text-burgundy-600' : 'text-charcoal-900 group-hover:text-burgundy-600'}`}>
                            {service.name}
                         </h4>
                         <div className="flex items-center gap-4 text-sm font-medium text-warmgrey-500">
                            <span className="flex items-center gap-1"><Clock size={14}/> {service.duration} mins</span>
                         </div>
                      </div>
                      <div className="text-right flex flex-col items-end gap-3">
                         <span className="font-semibold text-lg text-charcoal-900">₹{service.price}</span>
                         {/* Radio check circle */}
                         <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                           isSelected ? 'border-gold-500 bg-gold-500' : 'border-cream-200 group-hover:border-gold-500'
                         }`}>
                            {isSelected ? (
                              <CheckCircle2 size={16} className="text-white" />
                            ) : (
                              <div className="w-3 h-3 rounded-full bg-gold-500 opacity-0 transform scale-0 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300"></div>
                            )}
                         </div>
                      </div>
                   </div>
                   );
                })}
             </div>
          </div>

          {/* Sidebar Area - Info */}
          <div className="space-y-6">
             <div className="bg-white border border-cream-200 p-6 rounded-2xl">
                <h3 className="font-playfair font-bold text-lg text-charcoal-900 mb-4 border-b border-cream-100 pb-3">Contact & Info</h3>
                
                <div className="space-y-4 font-medium text-sm text-charcoal-900">
                   <a href={`tel:${d.phone}`} className="flex items-center gap-3 hover:text-burgundy-500 transition-colors">
                      <div className="w-8 h-8 rounded-full bg-cream-50 flex items-center justify-center shrink-0">
                         <Phone size={16} className="text-gold-500"/>
                      </div>
                      {d.phone}
                   </a>
                   <a href={`https://${d.website}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 hover:text-burgundy-500 transition-colors">
                      <div className="w-8 h-8 rounded-full bg-cream-50 flex items-center justify-center shrink-0">
                         <Globe size={16} className="text-gold-500"/>
                      </div>
                      {d.website}
                   </a>
                   <div className="flex items-start gap-3 pt-2">
                       <div className="w-8 h-8 rounded-full bg-cream-50 flex items-center justify-center shrink-0 mt-0.5">
                         <Info size={16} className="text-gold-500"/>
                      </div>
                      <p className="text-warmgrey-500 leading-relaxed text-xs">
                         This business manages their queue via QueueSmart. Booking in advance secures your spot and provides live tracking.
                      </p>
                   </div>
                </div>
             </div>

             <div className="bg-white border border-cream-200 p-6 rounded-2xl">
                <h3 className="font-playfair font-bold text-lg text-charcoal-900 mb-4 border-b border-cream-100 pb-3">Working Hours</h3>
                
                <div className="space-y-2.5 text-sm">
                   {d.hours.map((h, i) => {
                      const isToday = h.day === today;
                      return (
                         <div key={i} className={`flex justify-between items-center ${isToday ? 'font-bold text-burgundy-600 bg-cream-50 -mx-2 px-2 py-1 rounded-md' : 'text-warmgrey-500 font-medium'}`}>
                            <span>{h.day}</span>
                            <span>{h.open} - {h.close}</span>
                         </div>
                      )
                   })}
                </div>
             </div>
          </div>
       </div>

       {/* Sticky Book Button */}
       <div className="fixed bottom-0 left-0 right-0 md:sticky md:bottom-6 z-40 px-4 py-4 bg-white/90 md:bg-transparent backdrop-blur-md md:backdrop-filter-none border-t border-cream-200 md:border-none shadow-[0_-8px_32px_rgba(44,44,44,0.05)] md:shadow-none flex justify-center">
          <button 
             onClick={handleBookService}
             disabled={!selectedServiceId}
             className={`w-full md:w-1/2 lg:w-1/3 btn-primary shadow-warm-hover flex justify-between items-center px-8 ${!selectedServiceId ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
             <span className="font-semibold text-lg">Book Service</span>
             <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-lg">
                <span className="text-sm font-medium">Join Queue</span>
             </div>
          </button>
       </div>
    </motion.div>
  );
};
