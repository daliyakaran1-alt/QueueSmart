import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';

const testimonials = [
  {
    id: 1,
    name: "Meera Desai",
    role: "Regular Customer",
    avatar: "MD",
    rating: 5,
    text: "QueueSmart has completely transformed my salon visits. I no longer waste 40 minutes waiting — I just walk in at my turn. Absolutely brilliant!",
  },
  {
    id: 2,
    name: "Dr. Raj Kapoor",
    role: "Clinic Owner",
    avatar: "RK",
    rating: 5,
    text: "Managing patient queues was chaotic. With QueueSmart, my staff spends zero time on queue management and patients are happier than ever.",
  },
  {
    id: 3,
    name: "Ananya Sen",
    role: "Bank Customer",
    avatar: "AS",
    rating: 4,
    text: "I booked a bank token from my office, arrived exactly when my turn came — no waiting in long lines. The live tracker is incredibly accurate.",
  },
  {
    id: 4,
    name: "Vikram Joshi",
    role: "Restaurant Owner",
    avatar: "VJ",
    rating: 5,
    text: "Our customers love that they can track their table status in real time. Wait-time complaints dropped by 90% since we started using QueueSmart.",
  },
  {
    id: 5,
    name: "Priya Nair",
    role: "Government Employee",
    avatar: "PN",
    rating: 4,
    text: "Even passport offices use it now! I completed my application without standing in a single queue. The future of public services.",
  },
];

const avatarColors = ['bg-burgundy-500', 'bg-gold-500', 'bg-status-success', 'bg-blue-500', 'bg-rose-500'];

export const Testimonials = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', checkScroll);
    checkScroll();

    // Auto-scroll every 4 seconds
    const interval = setInterval(() => {
      if (!el) return;
      const { scrollLeft, scrollWidth, clientWidth } = el;
      if (scrollLeft >= scrollWidth - clientWidth - 10) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: 340, behavior: 'smooth' });
      }
    }, 4000);

    return () => { el.removeEventListener('scroll', checkScroll); clearInterval(interval); };
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    scrollRef.current?.scrollBy({ left: direction === 'left' ? -340 : 340, behavior: 'smooth' });
  };

  return (
    <section className="py-24 bg-white relative overflow-hidden">
      <div className="container mx-auto px-6 max-w-6xl">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-4xl font-playfair font-bold text-charcoal-900 mb-3">What People Say</h2>
            <p className="text-warmgrey-500 font-sans">Trusted by thousands of users and businesses.</p>
          </div>
          <div className="hidden md:flex gap-2">
            <button
              onClick={() => scroll('left')}
              disabled={!canScrollLeft}
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${
                canScrollLeft ? 'border-burgundy-500/20 text-burgundy-500 hover:bg-burgundy-50' : 'border-cream-200 text-cream-200 cursor-not-allowed'
              }`}
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => scroll('right')}
              disabled={!canScrollRight}
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${
                canScrollRight ? 'border-burgundy-500/20 text-burgundy-500 hover:bg-burgundy-50' : 'border-cream-200 text-cream-200 cursor-not-allowed'
              }`}
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex overflow-x-auto gap-6 pb-4 snap-x snap-mandatory hide-scrollbar -mx-6 px-6"
          style={{ scrollSnapType: 'x mandatory' }}
        >
          {testimonials.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="min-w-[320px] max-w-[320px] flex-shrink-0 bg-cream-50 border border-cream-200 p-6 rounded-2xl shadow-sm hover:shadow-warm transition-all duration-300 snap-start relative group"
            >
              <Quote size={32} className="text-burgundy-500/10 absolute top-4 right-4" />
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-11 h-11 ${avatarColors[i % avatarColors.length]} rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md`}>
                  {t.avatar}
                </div>
                <div>
                  <h4 className="font-semibold text-charcoal-900 text-sm">{t.name}</h4>
                  <p className="text-[11px] text-warmgrey-500">{t.role}</p>
                </div>
              </div>
              <div className="flex gap-0.5 mb-3">
                {Array.from({ length: 5 }).map((_, si) => (
                  <Star key={si} size={14} className={si < t.rating ? 'text-gold-500 fill-gold-500' : 'text-cream-200'} />
                ))}
              </div>
              <p className="text-sm text-warmgrey-500 leading-relaxed font-sans">{t.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
