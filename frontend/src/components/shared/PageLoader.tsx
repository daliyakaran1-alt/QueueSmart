import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const PageLoader = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate initial loading time (2.5 seconds minimum as specified)
    const timer = setTimeout(() => setLoading(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          key="loader"
          initial={{ opacity: 1 }}
          exit={{ 
            opacity: 0, 
            y: "-100%",
            transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] } 
          }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-cream-50 overflow-hidden"
        >
          {/* Subtle background queue watermark pattern */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-multiply" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M54.627 0l.83.83-1.66 1.66L54.628 2.5l-2.076-2.076 1.66-1.66.415.415zM27.5 38.5v-10h5v10h-5zm0-25v-10h5v10h-5z' fill='%237B2D42' fill-opacity='1' fill-rule='evenodd'/%3E%3C/svg%3E")`,
          }}></div>

          <div className="relative flex flex-col items-center z-10">
            {/* Animated Logo SVG */}
            <motion.svg
              width="120"
              height="120"
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="mb-6 drop-shadow-lg"
            >
              {/* Simplified stylized queue clock/tick logo for loader */}
              <motion.circle
                cx="50"
                cy="50"
                r="45"
                stroke="#C9954C"
                strokeWidth="4"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
              />
              <motion.path
                d="M50 20 L50 50 L70 50"
                stroke="#7B2D42"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
              />
              <motion.path
                d="M30 50 L45 65 L75 35"
                stroke="#4A7C59"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.8, delay: 1.2, ease: "easeOut" }}
              />
            </motion.svg>

            {/* Premium Typography Wordmark Reveal */}
            <div className="overflow-hidden">
              <motion.h1
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
                className="font-playfair text-5xl font-bold text-burgundy-500 tracking-tight"
              >
                Queue<span className="text-gold-500 font-light italic">Smart</span>
              </motion.h1>
            </div>
          </div>
          
          {/* Wipe effect underlying element */}
          <motion.div
            initial={{ height: "0%" }}
            exit={{ height: "100%" }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            className="absolute bottom-0 left-0 w-full bg-cream-100 z-0"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PageLoader;
