import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Search, MapPin, Star, Clock, Filter, Building, Activity, ShieldCheck, HeartPulse, Sparkles } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useTranslation } from 'react-i18next';
import { useBusinesses } from '../../services/queries';
import type { Business } from '../../types';

gsap.registerPlugin(ScrollTrigger);

const TiltCard = ({ children, to, className }: { children: React.ReactNode, to: string, className?: string }) => {
  const ref = useRef<HTMLAnchorElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["7deg", "-7deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-7deg", "7deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      style={{ rotateX, rotateY, transformStyle: "preserve-3d", perspective: 1000 }}
      className={className}
    >
      <Link 
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        to={to}
        className="block bg-white rounded-2xl overflow-hidden shadow-warm hover:shadow-warm-hover relative group h-full"
      >
        {children}
      </Link>
    </motion.div>
  );
};

const categories = [
  { id: 'all', labelKey: 'explore_categories', icon: <Filter size={16} />, fallback: 'All' },
  { id: 'Salon & Spa', labelKey: 'salon', icon: <Sparkles size={16} />, fallback: 'Salon & Spa' },
  { id: 'Hospitals', labelKey: 'hospital', icon: <HeartPulse size={16} />, fallback: 'Hospitals' },
  { id: 'Banks', labelKey: 'bank', icon: <Activity size={16} />, fallback: 'Banks' },
  { id: 'Govt Offices', labelKey: 'gov', icon: <Building size={16} />, fallback: 'Govt Offices' },
];

export const HomeFeed = () => {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const { data: businesses, isLoading } = useBusinesses(activeCategory);

  const placeholders = [t('search_placeholder1'), t('search_placeholder2'), t('search_placeholder3')];
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [userName, setUserName] = useState('User');

  useEffect(() => {
    try {
      const userStr = localStorage.getItem('queuesmart_user');
      if (userStr) {
        const user = JSON.parse(userStr);
        if (user && user.name) {
          setUserName(user.name.split(' ')[0]);
        }
      }
    } catch(e) {}
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholders.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [placeholders.length, t]);

  useEffect(() => {
    if (!isLoading && businesses && businesses.length > 0) {
      setTimeout(() => {
        gsap.fromTo(
          ".business-card-wrapper",
          { y: 50, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: ".masonry-grid",
              start: "top 85%",
            }
          }
        );
      }, 100);
    }
  }, [businesses, isLoading, activeCategory]);

  const filteredBusinesses = businesses?.filter(b => {
    const matchesSearch = b.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          b.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  }) || [];

  const leftCol = filteredBusinesses.filter((_, i) => i % 2 === 0);
  const rightCol = filteredBusinesses.filter((_, i) => i % 2 !== 0);

  const renderBusinessCard = (business: Business) => {
     let waitTime = 15; 
     let statusColor = "bg-status-success"; 
     let pulseColor = "bg-emerald-400";
     if (waitTime >= 30) {
        statusColor = "bg-status-error";
        pulseColor = "bg-red-400";
     } else if (waitTime >= 15) {
        statusColor = "bg-status-warning";
        pulseColor = "bg-amber-400";
     }
     
     let imageUrl = "https://images.unsplash.com/photo-1521590832167-7bfcfaa6362f?auto=format&fit=crop&w=600&q=80"; // Fallback
     try {
       const imgs = JSON.parse(business.images);
       if (imgs && imgs.length > 0) imageUrl = imgs[0];
     } catch (e) {}

     // Mock 'Closed' state for demo (e.g., 1 in 5 businesses are closed)
     const isClosed = parseInt(business.id.replace(/\D/g, '') || '0') % 5 === 0;

     return (
        <TiltCard key={business.id} to={`/app/business/${business.id}`} className="business-card-wrapper mb-6 w-full">
           <div>
             <div className="relative h-48 w-full overflow-hidden">
                <img 
                   src={imageUrl} 
                   alt={business.name} 
                   className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-medium text-charcoal-900 border border-cream-200" style={{ transform: "translateZ(20px)" }}>
                   {business.category}
                </div>
                
                <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-md border border-cream-200 flex items-center gap-2" style={{ transform: "translateZ(30px)" }}>
                   <div className="relative flex h-2.5 w-2.5">
                      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${pulseColor}`}></span>
                      <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${statusColor}`}></span>
                   </div>
                   <span className="text-sm font-semibold text-charcoal-900">{waitTime} <span className="text-xs text-warmgrey-500 font-normal">min wait</span></span>
                </div>
                 {/* Closed Overlay */}
                 {isClosed && (
                    <div className="absolute inset-0 bg-charcoal-900/60 backdrop-blur-[2px] z-20 flex items-center justify-center">
                       <div className="bg-white/95 px-4 py-2 rounded-xl text-sm font-bold text-charcoal-900 shadow-xl border border-white/50" style={{ transform: "translateZ(40px)" }}>
                          Opens at 9 AM
                       </div>
                    </div>
                 )}
              </div>

             <div className="p-5 bg-white" style={{ transform: "translateZ(10px)" }}>
                <div className="flex justify-between items-start mb-2">
                   <h3 className="font-playfair font-bold text-xl text-charcoal-900 leading-tight">
                      {business.name}
                      {business.verified && <ShieldCheck className="inline-block ml-1.5 text-blue-500 w-4 h-4" />}
                   </h3>
                   <div className="flex items-center gap-1 bg-cream-50 px-2 py-1 rounded-lg shrink-0">
                      <Star className="text-gold-500 fill-gold-500 w-3.5 h-3.5" />
                      <span className="text-sm font-semibold">4.5</span>
                   </div>
                </div>
                
                <div className="flex flex-col gap-2 mb-4">
                   <div className="flex items-center gap-2 text-sm text-warmgrey-500">
                      <MapPin className="w-4 h-4 shrink-0" />
                      <span className="truncate">{business.address}</span>
                   </div>
                   <div className="flex items-center gap-2 text-sm text-warmgrey-500">
                      <Clock className="w-4 h-4 shrink-0" />
                      <span>{business._count?.bookings || 0} recent bookings</span>
                   </div>
                </div>

                <div className="w-full bg-cream-50 text-burgundy-500 border border-burgundy-500/20 text-center py-3 rounded-xl font-medium tracking-wide group-hover:bg-burgundy-500 group-hover:text-white transition-colors">
                   Book Now
                </div>
             </div>
           </div>
        </TiltCard>
     )
  }

  return (
    <div className="w-full pb-8">
      <div className="mb-8">
         <h1 className="text-3xl font-playfair font-bold text-charcoal-900 mb-1">{t('greeting')}, {userName} 👋</h1>
         <p className="text-warmgrey-500 mb-6">Let's find you a spot and save some time.</p>
         
         <div className="relative group w-full max-w-2xl">
            <Search className="absolute left-4 top-4 text-warmgrey-500 group-focus-within:text-burgundy-500 transition-colors" size={20} />
            
            {!searchQuery && (
               <div className="absolute left-12 top-0 bottom-0 flex items-center pointer-events-none overflow-hidden h-full">
                  <AnimatePresence mode="wait">
                     <motion.span
                        key={placeholderIndex}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -20, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="text-warmgrey-500/70"
                     >
                        {placeholders[placeholderIndex]}
                     </motion.span>
                  </AnimatePresence>
               </div>
            )}
            
            <input
               type="text"
               className="w-full bg-white border border-cream-200 focus:border-gold-400 focus:shadow-warm px-4 py-4 pl-12 rounded-2xl focus:outline-none transition-all duration-300 font-sans text-charcoal-900"
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
            />
         </div>
      </div>

      <div className="flex overflow-x-auto gap-3 pb-4 mb-6 hide-scrollbar">
         {categories.map((cat) => (
            <button
               key={cat.id}
               onClick={() => setActiveCategory(cat.id)}
               className={`flex items-center gap-2 px-5 py-2.5 rounded-full whitespace-nowrap transition-all duration-300 border ${
                  activeCategory === cat.id 
                  ? 'bg-burgundy-500 text-white border-burgundy-500 shadow-md' 
                  : 'bg-white text-charcoal-900 border-cream-200 hover:border-gold-400 hover:bg-cream-50'
               }`}
            >
               {cat.icon}
               <span className="font-medium text-sm">{t(cat.labelKey) !== cat.labelKey ? t(cat.labelKey) : cat.fallback}</span>
            </button>
         ))}
      </div>

      {isLoading ? (
        <div className="w-full py-20 flex flex-col items-center justify-center">
            <div className="w-12 h-12 border-4 border-cream-200 border-t-burgundy-500 rounded-full animate-spin mb-4"></div>
            <p className="text-warmgrey-500">Finding best places...</p>
        </div>
      ) : filteredBusinesses.length > 0 ? (
         <div className="masonry-grid flex gap-6 w-full items-start">
            <div className="w-full md:w-1/2 flex flex-col">
               {leftCol.map(renderBusinessCard)}
               <div className="md:hidden flex flex-col">
                  {rightCol.map(renderBusinessCard)}
               </div>
            </div>
            
            <div className="hidden md:flex w-1/2 flex-col">
               {rightCol.map(renderBusinessCard)}
            </div>
         </div>
      ) : (
         <div className="w-full py-20 flex flex-col items-center justify-center text-center bg-white rounded-3xl border border-cream-200 border-dashed">
            <div className="w-24 h-24 bg-cream-100 rounded-full flex items-center justify-center mb-4 text-warmgrey-500">
               <Search size={32} />
            </div>
            <h3 className="text-xl font-playfair font-bold text-charcoal-900 mb-2">No businesses found</h3>
            <p className="text-warmgrey-500">Try adjusting your search or category filter.</p>
         </div>
      )}
    </div>
  );
};
