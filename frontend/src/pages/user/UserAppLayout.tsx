import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Home, CalendarClock, Activity, User, Bell, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from '../../services/queries';
import { useQueryClient } from '@tanstack/react-query';
import { socketService } from '../../services/socket';
import { formatDistanceToNow } from 'date-fns';
import type { Notification as NotificationType } from '../../types';

export const UserAppLayout = () => {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const navItems = [
    { icon: <Home size={24} />, label: "Home", path: "/app" },
    { icon: <CalendarClock size={24} />, label: "Bookings", path: "/app/bookings" },
    { icon: <Activity size={24} />, label: "Live Queue", path: "/app/queue" },
    { icon: <User size={24} />, label: "Profile", path: "/app/profile" },
  ];

  const currentUser = JSON.parse(localStorage.getItem('queuesmart_user') || '{}');
  const { data: notifications = [], refetch } = useNotifications(currentUser?.id || '');
  const { mutate: markRead } = useMarkNotificationRead();
  const { mutate: markAllRead } = useMarkAllNotificationsRead();

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    if (currentUser?.id) {
      socketService.joinUser(currentUser.id);
      socketService.onNotification((newNote: NotificationType) => {
        refetch();
        queryClient.invalidateQueries({ queryKey: ['bookings', 'my', currentUser.id] });
        queryClient.invalidateQueries({ queryKey: ['queue'] });
        if ('Notification' in window && Notification.permission === 'granted' && document.visibilityState !== 'visible') {
           new Notification(newNote.title, { body: newNote.message, icon: '/favicon.ico' });
        }
      });
      return () => {
        socketService.leaveUser(currentUser.id);
        socketService.offNotification();
      };
    }
  }, [currentUser?.id, refetch]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNotificationClick = (n: NotificationType) => {
    if (!n.read) markRead(n.id);
  };

  return (
    <div className="min-h-screen bg-cream-50 pb-20 md:pb-0 flex flex-col md:flex-row">
      
      {/* Top Bar for Mobile */}
      <div className="md:hidden sticky top-0 z-40 bg-cream-50/80 backdrop-blur-md border-b border-cream-200 px-4 py-3 flex justify-between items-center w-full">
         <div className="font-playfair text-xl font-bold text-burgundy-500">
            Queue<span className="text-gold-500 italic font-light">Smart</span>
         </div>
         <button onClick={() => setNotificationsOpen(!notificationsOpen)} className="relative p-2 bg-white rounded-full shadow-sm hover:shadow-warm transition-shadow text-burgundy-500">
            <Bell size={20} />
            {unreadCount > 0 && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-burgundy-500 rounded-full border-2 border-white"></span>}
         </button>
      </div>

      {/* Desktop Sidebar */}
      <nav className="hidden md:flex flex-col w-64 h-screen sticky top-0 bg-white border-r border-cream-200 shadow-warm px-6 py-8 z-40">
        <div className="font-playfair text-3xl font-bold text-burgundy-500 mb-12 px-2 cursor-pointer" onClick={() => navigate('/app')}>
          Queue<span className="text-gold-500 italic font-light">Smart</span>
        </div>

        <div className="flex-1 flex flex-col gap-2">
          {navItems.map((item, i) => (
            <NavLink 
              key={i} 
              to={item.path}
              end={item.path === '/app'}
              className={({ isActive }) => 
                `flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
                  isActive 
                  ? 'bg-burgundy-500 text-white shadow-md' 
                  : 'text-warmgrey-500 hover:bg-cream-100/50 hover:text-charcoal-900'
                }`
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </div>

        <button onClick={() => setNotificationsOpen(!notificationsOpen)} className="mt-auto flex items-center justify-between px-4 py-3 rounded-xl bg-cream-100/50 text-charcoal-900 hover:bg-cream-100 transition-colors">
          <div className="flex items-center gap-4 font-medium">
             <Bell size={24} className="text-burgundy-500"/>
             Notifications
          </div>
          {unreadCount > 0 && <span className="w-5 h-5 flex items-center justify-center bg-burgundy-500 text-white text-xs rounded-full">{unreadCount}</span>}
        </button>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-5xl mx-auto md:p-8 p-4 relative z-10">
        <AnimatePresence mode="wait">
           <Outlet />
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-cream-200 px-6 py-3 flex justify-between items-center shadow-[0_-8px_32px_rgba(123,45,66,0.05)] z-50">
        {navItems.map((item, i) => (
          <NavLink
            key={i}
            to={item.path}
            end={item.path === '/app'}
            className={({ isActive }) => 
              `flex flex-col items-center gap-1 transition-colors duration-300 ${
                isActive ? 'text-burgundy-500' : 'text-warmgrey-500 hover:text-charcoal-900'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className="relative">
                   {item.icon}
                   {isActive && (
                      <motion.div 
                        layoutId="nav-indicator"
                        className="absolute -bottom-2 left-1/2 w-1 h-1 bg-burgundy-500 rounded-full"
                        style={{ x: "-50%" }}
                      />
                   )}
                </div>
                <span className="text-[10px] font-medium">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
      
      {/* Notifications Slide-over panel */}
      <AnimatePresence>
         {notificationsOpen && (
            <>
               <motion.div 
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 exit={{ opacity: 0 }}
                 onClick={() => setNotificationsOpen(false)}
                 className="fixed inset-0 bg-charcoal-900/20 backdrop-blur-sm z-50 md:hidden"
               />
               <motion.div 
                 initial={{ x: "100%" }}
                 animate={{ x: 0 }}
                 exit={{ x: "100%" }}
                 transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                 className="fixed right-0 top-0 bottom-0 w-full md:w-96 bg-white shadow-2xl z-[60] p-6 flex flex-col"
               >
                  <div className="flex justify-between items-center mb-8">
                     <h3 className="text-2xl font-playfair font-bold text-burgundy-600">Notifications</h3>
                     <div className="flex items-center gap-3">
                       {unreadCount > 0 && (
                          <button onClick={() => markAllRead(currentUser?.id)} className="text-xs font-semibold text-burgundy-500 hover:text-burgundy-600 flex items-center gap-1">
                             <CheckCircle2 size={14} /> Mark all read
                          </button>
                       )}
                       <button onClick={() => setNotificationsOpen(false)} className="p-2 text-warmgrey-500 hover:text-charcoal-900 bg-cream-50 rounded-full">✕</button>
                     </div>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto space-y-3">
                     {notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-40 text-warmgrey-500">
                           <Bell size={32} className="mb-2 opacity-50" />
                           <p className="font-medium">No notifications yet</p>
                        </div>
                     ) : (
                        notifications.map((note) => (
                           <div 
                             key={note.id} 
                             onClick={() => handleNotificationClick(note)}
                             className={`p-4 rounded-xl relative overflow-hidden cursor-pointer transition-colors ${note.read ? 'bg-cream-50/50 opacity-75' : 'bg-cream-50 border border-burgundy-500/10'}`}
                           >
                              {!note.read && <div className="absolute left-0 top-0 bottom-0 w-1 bg-burgundy-500"></div>}
                              <div className="flex gap-3">
                                 <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${note.read ? 'bg-cream-100 text-warmgrey-500' : 'bg-burgundy-100 text-burgundy-600'}`}>
                                    <Bell size={20} />
                                 </div>
                                 <div className="flex-1">
                                    <h4 className={`font-semibold text-sm mb-1 ${note.read ? 'text-charcoal-900/70' : 'text-charcoal-900'}`}>{note.title}</h4>
                                    <p className="text-xs text-warmgrey-500 mb-2 leading-relaxed">{note.message}</p>
                                    <span className="text-[10px] text-warmgrey-500 font-medium px-2 py-1 bg-white/50 rounded inline-block">
                                       {formatDistanceToNow(new Date(note.createdAt), { addSuffix: true })}
                                    </span>
                                 </div>
                              </div>
                           </div>
                        ))
                     )}
                  </div>
               </motion.div>
            </>
         )}
      </AnimatePresence>
    </div>
  );
};
