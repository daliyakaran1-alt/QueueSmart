import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, Building, CreditCard, Landmark, Utensils, MoreHorizontal, Users, Clock, CheckCircle, TrendingDown } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Testimonials } from '../../components/landing/Testimonials';
import { Footer } from '../../components/landing/Footer';

gsap.registerPlugin(ScrollTrigger);

export const LandingPage = () => {
  const { t } = useTranslation();
  const heroRef = useRef<HTMLDivElement>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);
  
  // Parallax Effect for Hero
  const { scrollY } = useScroll();
  const yHeroBg = useTransform(scrollY, [0, 1000], [0, 400]); // 0.4x speed

  // Typewriter effect states
  const words = ["at the Salon", "at the Hospital", "at the Bank", "at Government Offices"];
  const [currentWordIndex, setCurrentWordIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentWordIndex((prev) => (prev + 1) % words.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [words.length]);

  // GSAP Scroll Animations
  useEffect(() => {
    // Categories Stagger Reveal
    if (categoriesRef.current) {
      gsap.fromTo(
        gsap.utils.toArray('.category-card'),
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: categoriesRef.current,
            start: 'top 80%',
          }
        }
      );
    }

    // Number Counter Animation
    const counters = document.querySelectorAll('.stat-counter');
    counters.forEach(counter => {
      const target = parseInt(counter.getAttribute('data-target') || '0', 10);
      ScrollTrigger.create({
        trigger: counter,
        start: "top 90%",
        onEnter: () => {
          gsap.to(counter, {
            innerHTML: target,
            duration: 2,
            snap: { innerHTML: 1 },
            ease: "power2.out",
            onUpdate: function() {
              if (counter.nodeType === 1) {
                  const val = Math.round(Number(this.targets()[0].innerHTML));
                  counter.innerHTML = val.toLocaleString() + (counter.getAttribute('data-suffix') || '');
              }
            }
          });
        },
        once: true
      });
    });
  }, []);

  return (
    <div className="w-full">
      {/* 1. HERO SECTION (Parallax) */}
      <section ref={heroRef} className="relative w-full h-screen overflow-hidden flex items-center justify-center pt-20">
        <motion.div 
          style={{ y: yHeroBg }} 
          className="absolute inset-0 pointer-events-none"
        >
          {/* Abstract warm mesh gradient & Pattern */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-cream-100 via-cream-50 to-burgundy-500/5 opacity-50"></div>
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-multiply" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M54.627 0l.83.83-1.66 1.66L54.628 2.5l-2.076-2.076 1.66-1.66.415.415zM27.5 38.5v-10h5v10h-5zm0-25v-10h5v10h-5z' fill='%237B2D42' fill-opacity='1' fill-rule='evenodd'/%3E%3C/svg%3E")`,
          }}></div>
        </motion.div>

        <div className="container mx-auto px-6 relative z-10 text-center max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 2.6 }} // Reveal after loader
          >
            <h1 className="text-5xl md:text-7xl font-playfair font-bold text-charcoal-900 leading-tight mb-6">
              Your Time is Precious.<br/>
              <span className="text-burgundy-500">Never Wait Blindly Again.</span>
            </h1>
            
            <div className="h-12 mb-10 overflow-hidden relative">
               <AnimatePresence mode="wait">
                  <motion.p
                    key={currentWordIndex}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="text-2xl md:text-3xl font-cormorant text-warmgrey-500 italic"
                  >
                    {words[currentWordIndex]}
                  </motion.p>
               </AnimatePresence>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Link to="/app" className="btn-primary w-full sm:w-auto text-lg px-8 py-4">
                {t('book_queue')}
              </Link>
              <Link to="/admin/login" className="btn-secondary w-full sm:w-auto text-lg px-8 py-4">
                {t('for_businesses')}
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. HOW IT WORKS */}
      <section className="py-24 bg-white relative">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="text-center mb-16 px-4">
            <h2 className="text-4xl font-playfair font-bold mb-4 text-burgundy-600">How QueueSmart Works</h2>
            <p className="text-lg text-warmgrey-500 font-sans max-w-2xl mx-auto">Three simple steps to reclaim your time and avoid the frustration of standing in line.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-12 relative">
             {/* Dotted line connecting steps - hidden on mobile */}
             <div className="hidden md:block absolute top-[60px] left-[15%] right-[15%] border-t-2 border-dashed border-gold-500/40 z-0"></div>
             
             {[
               { icon: <Building size={32} className="text-burgundy-500"/>, title: "Choose a Business", desc: "Find salons, clinics, banks, or offices near you." },
               { icon: <Calendar size={32} className="text-burgundy-500"/>, title: "Book Your Spot", desc: "View live wait times and secure your queue position instantly." },
               { icon: <CheckCircle size={32} className="text-burgundy-500"/>, title: "Get Notified", desc: "We'll alert you exactly when it's your turn. Relax until then." }
             ].map((step, i) => (
                <div key={i} className="relative z-10 flex flex-col items-center text-center group cursor-default">
                  <div className="w-16 h-16 rounded-2xl bg-cream-100 flex items-center justify-center mb-6 shadow-warm group-hover:shadow-warm-hover group-hover:-translate-y-2 transition-all duration-300">
                     {step.icon}
                  </div>
                  <div className="w-8 h-8 rounded-full bg-gold-500 text-white font-bebas flex items-center justify-center absolute -top-3 -right-3 shadow-md border-2 border-white">
                    {i + 1}
                  </div>
                  <h3 className="text-2xl font-playfair font-semibold mb-3">{step.title}</h3>
                  <p className="text-warmgrey-500">{step.desc}</p>
                </div>
             ))}
          </div>
        </div>
      </section>

      {/* 3. CATEGORIES */}
      <section ref={categoriesRef} className="py-24 bg-cream-50 relative overflow-hidden">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-4xl font-playfair font-bold mb-3 text-charcoal-900">Explore Categories</h2>
              <p className="text-warmgrey-500 font-sans">Queue smart anywhere you go.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {[
              { icon: <Building />, name: "Salon & Spa", color: "bg-rose-100/80 text-rose-700 border-rose-200" },
              { icon: <Users />, name: "Hospitals", color: "bg-blue-100/80 text-blue-700 border-blue-200" },
              { icon: <Landmark />, name: "Banks", color: "bg-emerald-100/80 text-emerald-700 border-emerald-200" },
              { icon: <CreditCard />, name: "Govt Offices", color: "bg-amber-100/80 text-amber-700 border-amber-200" },
              { icon: <Utensils />, name: "Restaurants", color: "bg-orange-100/80 text-orange-700 border-orange-200" },
              { icon: <MoreHorizontal />, name: "View All", color: "bg-cream-200 text-charcoal-900 border-cream-200" },
            ].map((cat, i) => (
              <div key={i} className={`category-card flex flex-col items-center justify-center p-6 rounded-2xl border ${cat.color} hover:shadow-warm-hover hover:-translate-y-1 transition-all duration-300 cursor-pointer`}>
                <div className="mb-4 bg-white/50 p-3 rounded-full">{cat.icon}</div>
                <span className="font-medium text-sm text-center">{cat.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. LIVE STATS */}
      <section className="py-20 bg-burgundy-500 text-white relative">
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none mix-blend-overlay" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M54.627 0l.83.83-1.66 1.66L54.628 2.5l-2.076-2.076 1.66-1.66.415.415zM27.5 38.5v-10h5v10h-5zm0-25v-10h5v10h-5z' fill='%23FFFFFF' fill-opacity='1' fill-rule='evenodd'/%3E%3C/svg%3E")`,
        }}></div>
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-white/20">
            {[
              { num: "1250", label: "Businesses Live", suffix: "+" },
              { num: "45000", label: "Queues Managed", suffix: "" },
              { num: "18", label: "Wait Months Saved", suffix: "" },
              { num: "98", label: "Happy Users", suffix: "%" },
            ].map((stat, i) => (
              <div key={i} className="px-4">
                <div className="text-5xl lg:text-6xl font-bebas text-gold-400 mb-2">
                  <span className="stat-counter" data-target={stat.num} data-suffix={stat.suffix}>0</span>
                </div>
                <div className="font-cormorant text-xl text-cream-100 opacity-90">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* 5. CTA Footer / App Download */}
      <section className="py-24 bg-cream-100 relative overflow-hidden">
        <div className="container mx-auto px-6 max-w-4xl text-center">
          <h2 className="text-4xl md:text-5xl font-playfair font-bold mb-6 text-charcoal-900">Ready to stop waiting?</h2>
          <p className="text-xl text-warmgrey-500 mb-10 max-w-2xl mx-auto">Join thousands of users who are taking back control of their time with QueueSmart.</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/app" className="btn-primary text-lg px-8 py-4">
              Get Started for Free
            </Link>
          </div>
        </div>
      </section>

      {/* 6. TESTIMONIALS */}
      <Testimonials />

      {/* 7. FOOTER */}
      <Footer />

    </div>
  );
};

export default LandingPage;
