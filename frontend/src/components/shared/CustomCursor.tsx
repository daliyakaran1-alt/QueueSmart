import React, { useEffect, useState, useRef } from 'react';
import gsap from 'gsap';

export const CustomCursor = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Only show on desktop
    if (window.innerWidth < 768) return;
    
    setIsVisible(true);
    document.body.classList.add('custom-cursor-active');

    const cursor = cursorRef.current;
    const dot = dotRef.current;

    if (!cursor || !dot) return;

    // Set initial GSAP positions so it doesn't jump
    gsap.set([cursor, dot], { xPercent: -50, yPercent: -50 });

    const moveCursor = (e: MouseEvent) => {
      // Fast follow for the small dot
      gsap.to(dot, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.1,
        ease: 'power2.out',
      });

      // Slower trailing follow for the outer ring
      gsap.to(cursor, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.5,
        ease: 'power3.out',
      });
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // Triggers if hovering over an a tag, button, or element with cursor pointer
      if (
        target.tagName.toLowerCase() === 'a' ||
        target.tagName.toLowerCase() === 'button' ||
        window.getComputedStyle(target).cursor === 'pointer'
      ) {
        gsap.to(cursor, {
          scale: 1.8,
          backgroundColor: 'rgba(201, 149, 76, 0.1)', // Gold tint
          borderColor: 'rgba(201, 149, 76, 0.4)',
          duration: 0.3,
        });
        gsap.to(dot, {
          scale: 0.5,
          backgroundColor: '#C9954C', // Solid gold
          duration: 0.3,
        });
      } else {
        gsap.to(cursor, {
          scale: 1,
          backgroundColor: 'transparent',
          borderColor: 'rgba(201, 149, 76, 0.6)',
          duration: 0.3,
        });
        gsap.to(dot, {
          scale: 1,
          backgroundColor: '#C9954C',
          duration: 0.3,
        });
      }
    };

    window.addEventListener('mousemove', moveCursor);
    window.addEventListener('mouseover', handleMouseOver);

    return () => {
      window.removeEventListener('mousemove', moveCursor);
      window.removeEventListener('mouseover', handleMouseOver);
      document.body.classList.remove('custom-cursor-active');
    };
  }, []);

  if (!isVisible) return null;

  return (
    <>
      <div
        ref={cursorRef}
        className="fixed top-0 left-0 w-8 h-8 rounded-full border border-gold-500/60 pointer-events-none z-[9999]"
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-2 h-2 rounded-full bg-gold-500 shadow-[0_0_8px_rgba(201,149,76,0.8)] pointer-events-none z-[9999]"
      />
    </>
  );
};

export default CustomCursor;
