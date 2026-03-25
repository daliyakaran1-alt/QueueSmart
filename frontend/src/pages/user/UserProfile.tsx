import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  User, Mail, Phone, Camera, Heart, Bell, BellOff,
  Globe, LogOut, ChevronRight, Edit3, Check, Moon, Sun,
  Star, MapPin, Clock
} from 'lucide-react';

const mockFavorites = [
  { id: 1, name: "Luxe Aura Hair Studio", category: "Salon & Spa", rating: 4.8, image: "https://images.unsplash.com/photo-1521590832167-7bfcfaa6362f?w=200" },
  { id: 2, name: "Central Lifeline Hospital", category: "Hospitals", rating: 4.5, image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=200" },
];

export const UserProfile = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const currentUser = JSON.parse(localStorage.getItem('queuesmart_user') || '{}');
  const [profile, setProfile] = useState({
    name: currentUser.name || 'User',
    email: currentUser.email || '',
    phone: currentUser.phone || ''
  });
  
  const getInitials = (name: string) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const handleLogout = () => {
    localStorage.removeItem('queuesmart_user');
    localStorage.removeItem('queuesmart_token');
    navigate('/login');
  };
  const [notifications, setNotifications] = useState({
    booking: true,
    queue: true,
    promo: false
  });
  const [isDark, setIsDark] = useState(false);

  React.useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const languages = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'hi', label: 'हिंदी', native: 'Hindi' },
    { code: 'mr', label: 'मराठी', native: 'Marathi' },
  ];

  const handleLanguageChange = (code: string) => {
    i18n.changeLanguage(code);
    localStorage.setItem('app_language', code);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-2xl mx-auto pb-10"
    >
      <h1 className="text-3xl font-playfair font-bold text-charcoal-900 mb-8">Profile & Settings</h1>

      {/* Profile Card */}
      <div className="bg-white rounded-2xl border border-cream-200 p-6 mb-6 shadow-sm">
        <div className="flex items-center gap-5 mb-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-burgundy-100 flex items-center justify-center text-burgundy-600 font-bebas text-3xl border-2 border-burgundy-500/20 shadow-warm">
              {getInitials(profile.name)}
            </div>
            <button className="absolute -bottom-1 -right-1 w-7 h-7 bg-gold-500 text-white rounded-full flex items-center justify-center shadow-md hover:bg-gold-400 transition-colors">
              <Camera size={14} />
            </button>
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-playfair font-bold text-charcoal-900">{profile.name}</h2>
            <p className="text-sm text-warmgrey-500 flex items-center gap-1">
              <Mail size={14} /> {profile.email}
            </p>
          </div>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              isEditing
                ? 'bg-status-success text-white'
                : 'bg-cream-50 text-charcoal-900 border border-cream-200 hover:border-gold-400'
            }`}
          >
            {isEditing ? <><Check size={14} className="inline mr-1" /> Save</> : <><Edit3 size={14} className="inline mr-1" /> Edit</>}
          </button>
        </div>

        {isEditing && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="space-y-4 pt-4 border-t border-cream-100"
          >
            <div className="relative group">
              <User className="absolute left-4 top-3.5 text-warmgrey-500 group-focus-within:text-gold-500 transition-colors" size={18} />
              <input type="text" value={profile.name} onChange={(e) => setProfile({...profile, name: e.target.value})}
                className="input-field pl-12" placeholder="Full Name" />
            </div>
            <div className="relative group">
              <Mail className="absolute left-4 top-3.5 text-warmgrey-500 group-focus-within:text-gold-500 transition-colors" size={18} />
              <input type="email" value={profile.email} onChange={(e) => setProfile({...profile, email: e.target.value})}
                className="input-field pl-12" placeholder="Email" />
            </div>
            <div className="relative group">
              <Phone className="absolute left-4 top-3.5 text-warmgrey-500 group-focus-within:text-gold-500 transition-colors" size={18} />
              <input type="tel" value={profile.phone} onChange={(e) => setProfile({...profile, phone: e.target.value})}
                className="input-field pl-12" placeholder="Phone" />
            </div>
          </motion.div>
        )}
      </div>

      {/* Favourite Businesses */}
      <div className="bg-white rounded-2xl border border-cream-200 p-6 mb-6 shadow-sm">
        <h3 className="font-playfair font-bold text-lg text-charcoal-900 mb-4 flex items-center gap-2">
          <Heart size={18} className="text-burgundy-500" /> Favourites
        </h3>
        <div className="space-y-3">
          {mockFavorites.map((biz) => (
            <div key={biz.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-cream-50 transition-colors cursor-pointer group"
              onClick={() => navigate(`/app/business/${biz.id}`)}>
              <img src={biz.image} alt={biz.name} className="w-12 h-12 rounded-xl object-cover" />
              <div className="flex-1">
                <h4 className="font-semibold text-charcoal-900 text-sm group-hover:text-burgundy-600 transition-colors">{biz.name}</h4>
                <p className="text-xs text-warmgrey-500">{biz.category}</p>
              </div>
              <div className="flex items-center gap-1 bg-cream-50 px-2 py-1 rounded-lg">
                <Star className="text-gold-500 fill-gold-500 w-3 h-3" />
                <span className="text-xs font-bold">{biz.rating}</span>
              </div>
              <ChevronRight size={16} className="text-warmgrey-500" />
            </div>
          ))}
          {mockFavorites.length === 0 && (
            <div className="text-center py-8 text-warmgrey-500">
              <Heart size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm">No favourites yet. Start exploring businesses!</p>
            </div>
          )}
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="bg-white rounded-2xl border border-cream-200 p-6 mb-6 shadow-sm">
        <h3 className="font-playfair font-bold text-lg text-charcoal-900 mb-4 flex items-center gap-2">
          <Bell size={18} className="text-burgundy-500" /> Notifications
        </h3>
        <div className="space-y-4">
          {[
            { key: 'booking', label: 'Booking Confirmations', desc: 'Get notified when you book or cancel' },
            { key: 'queue', label: 'Queue Position Updates', desc: "Alerts when it's almost your turn" },
            { key: 'promo', label: 'Promotions & Updates', desc: 'New features and special offers' },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-charcoal-900 text-sm">{item.label}</p>
                <p className="text-[11px] text-warmgrey-500">{item.desc}</p>
              </div>
              <button
                onClick={() => setNotifications(prev => ({ ...prev, [item.key]: !prev[item.key as keyof typeof prev] }))}
                className={`w-12 h-6 rounded-full relative p-1 transition-colors duration-300 ${
                  notifications[item.key as keyof typeof notifications] ? 'bg-burgundy-500' : 'bg-cream-200'
                }`}
              >
                <motion.div
                  animate={{ x: notifications[item.key as keyof typeof notifications] ? 24 : 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  className="w-4 h-4 bg-white rounded-full shadow-sm"
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Language Selector */}
      <div className="bg-white rounded-2xl border border-cream-200 p-6 mb-6 shadow-sm">
        <h3 className="font-playfair font-bold text-lg text-charcoal-900 mb-4 flex items-center gap-2">
          <Globe size={18} className="text-burgundy-500" /> Language
        </h3>
        <div className="flex gap-3">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              className={`flex-1 py-3 px-4 rounded-xl border transition-all duration-300 text-center ${
                i18n.language === lang.code
                  ? 'bg-burgundy-500 text-white border-burgundy-500 shadow-md'
                  : 'bg-white text-charcoal-900 border-cream-200 hover:border-gold-400'
              }`}
            >
              <span className="block font-bold text-sm">{lang.label}</span>
              <span className="block text-[10px] mt-0.5 opacity-70">{lang.native}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Theme Toggle */}
      <div className="bg-white rounded-2xl border border-cream-200 p-6 mb-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isDark ? <Moon size={18} className="text-burgundy-500" /> : <Sun size={18} className="text-gold-500" />}
            <div>
              <p className="font-semibold text-charcoal-900 text-sm">Theme</p>
              <p className="text-[11px] text-warmgrey-500">{isDark ? 'Dark Mode' : 'Light Cream'}</p>
            </div>
          </div>
          <button
            onClick={() => setIsDark(!isDark)}
            className={`w-12 h-6 rounded-full relative p-1 transition-colors duration-300 ${
              isDark ? 'bg-charcoal-900' : 'bg-cream-200'
            }`}
          >
            <motion.div
              animate={{ x: isDark ? 24 : 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className="w-4 h-4 bg-white rounded-full shadow-sm"
            />
          </button>
        </div>
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full py-4 bg-white border border-status-error/20 text-status-error font-semibold rounded-2xl hover:bg-red-50 transition-colors flex items-center justify-center gap-2"
      >
        <LogOut size={18} /> Sign Out
      </button>
    </motion.div>
  );
};
