import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Github, Twitter, Instagram, Linkedin, Globe } from 'lucide-react';

export const Footer = () => {
  const { i18n } = useTranslation();

  const handleLanguageChange = (code: string) => {
    i18n.changeLanguage(code);
    localStorage.setItem('app_language', code);
  };

  return (
    <footer className="bg-charcoal-900 text-white relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M54.627 0l.83.83-1.66 1.66L54.628 2.5l-2.076-2.076 1.66-1.66.415.415zM27.5 38.5v-10h5v10h-5zm0-25v-10h5v10h-5z' fill='%23FFFFFF' fill-opacity='1' fill-rule='evenodd'/%3E%3C/svg%3E")`,
      }}></div>

      <div className="container mx-auto px-6 max-w-6xl py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Logo + Desc */}
          <div className="md:col-span-1">
            <h3 className="font-playfair text-2xl font-bold mb-4">
              Queue<span className="text-gold-500 italic font-light">Smart</span>
            </h3>
            <p className="text-sm text-white/60 leading-relaxed mb-6">
              The smart way to manage queues. Save time, skip the wait, and arrive exactly when it's your turn.
            </p>
            <div className="flex gap-3">
              {[Github, Twitter, Instagram, Linkedin].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-gold-500 transition-colors">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* For Users */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-widest text-gold-500 mb-4">For Users</h4>
            <ul className="space-y-2.5 text-sm text-white/60">
              <li><Link to="/app" className="hover:text-white transition-colors">Explore Businesses</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Create Account</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Sign In</Link></li>
              <li><Link to="/app/bookings" className="hover:text-white transition-colors">My Bookings</Link></li>
              <li><Link to="/app/queue" className="hover:text-white transition-colors">Queue Tracker</Link></li>
            </ul>
          </div>

          {/* For Businesses */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-widest text-gold-500 mb-4">For Businesses</h4>
            <ul className="space-y-2.5 text-sm text-white/60">
              <li><Link to="/admin/login" className="hover:text-white transition-colors">Admin Login</Link></li>
              <li><Link to="/admin/dashboard" className="hover:text-white transition-colors">Dashboard</Link></li>
              <li><Link to="/admin/services" className="hover:text-white transition-colors">Manage Services</Link></li>
              <li><Link to="/admin/analytics" className="hover:text-white transition-colors">Analytics</Link></li>
            </ul>
          </div>

          {/* Language */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-widest text-gold-500 mb-4 flex items-center gap-2">
              <Globe size={14} /> Language
            </h4>
            <div className="flex flex-col gap-2">
              {[
                { code: 'en', label: 'English' },
                { code: 'hi', label: 'हिंदी (Hindi)' },
                { code: 'mr', label: 'मराठी (Marathi)' },
              ].map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => handleLanguageChange(lang.code)}
                  className={`text-left text-sm px-3 py-2 rounded-lg transition-colors ${
                    i18n.language === lang.code
                      ? 'bg-gold-500/20 text-gold-400 font-semibold'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Gold divider line */}
        <div className="h-px bg-gold-500/20 mb-8"></div>

        <div className="flex flex-col md:flex-row justify-between items-center text-xs text-white/40">
          <p>&copy; {new Date().getFullYear()} QueueSmart. All rights reserved.</p>
          <p className="mt-2 md:mt-0">Designed with ♥ for your time.</p>
        </div>
      </div>
    </footer>
  );
};
