import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Settings, BarChart3, LogOut, Menu, X, Bell, ClipboardList } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const navigate = useNavigate();

  // Dynamically load auth info
  const adminData = JSON.parse(localStorage.getItem('queuesmart_admin') || '{}');
  const adminName = adminData.name || 'Admin';
  // Retrieve leading initials
  const initials = adminName.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();

  const businessLinks = [
    { icon: <LayoutDashboard size={20} />, label: "Dashboard", path: "/admin/dashboard" },
    { icon: <Users size={20} />, label: "Live Queue", path: "/admin/queue" },
    { icon: <ClipboardList size={20} />, label: "Bookings", path: "/admin/bookings" },
    { icon: <Settings size={20} />, label: "Services", path: "/admin/services" },
    { icon: <BarChart3 size={20} />, label: "Analytics", path: "/admin/analytics" },
  ];

  const handleLogout = () => {
    localStorage.removeItem('queuesmart_token');
    localStorage.removeItem('queuesmart_admin');
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-cream-100 flex overflow-hidden">
      
      {/* Sidebar Navigation */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="hidden md:flex flex-col h-screen bg-white border-r border-cream-200 shadow-warm relative z-50 transition-all duration-300"
      >
        <div className="p-6 h-24 flex items-center justify-between overflow-hidden">
          <AnimatePresence>
            {isSidebarOpen && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="font-playfair text-2xl font-bold text-burgundy-600 whitespace-nowrap"
              >
                Queue<span className="text-gold-500 italic font-light">Smart</span> Admin
              </motion.div>
            )}
          </AnimatePresence>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-cream-50 rounded-lg text-warmgrey-500"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 py-4">
          {businessLinks.map((link, i) => (
            <NavLink
              key={i}
              to={link.path}
              className={({ isActive }) => 
                `flex items-center gap-4 px-4 py-3.5 rounded-xl font-medium transition-all duration-300 group ${
                  isActive 
                  ? 'bg-burgundy-500 text-white shadow-md shadow-burgundy-500/20' 
                  : 'text-warmgrey-500 hover:bg-cream-50 hover:text-charcoal-900Secondary Background'
                }`
              }
            >
              <span className={`${isSidebarOpen ? '' : 'mx-auto'}`}>{link.icon}</span>
              {isSidebarOpen && <span>{link.label}</span>}
              {!isSidebarOpen && (
                <div className="absolute left-20 bg-charcoal-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                  {link.label}
                </div>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 mt-auto border-t border-cream-100">
           <button 
             onClick={handleLogout}
             className="w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-status-error hover:bg-red-50 transition-colors font-medium group"
           >
             <span className={`${isSidebarOpen ? '' : 'mx-auto'}`}><LogOut size={20} /></span>
             {isSidebarOpen && <span>Logout</span>}
           </button>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden h-screen">
        
        {/* Top bar header */}
        <header className="h-20 bg-white border-b border-cream-200 px-8 flex items-center justify-between shrink-0">
          <div className="md:hidden">
             <button className="p-2 -ml-2" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
                <Menu size={24} className="text-warmgrey-500" />
             </button>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="hidden sm:block">
                <h2 className="text-charcoal-900 font-bold font-playfair text-xl tracking-wide">
                   Command Center
                </h2>
                <p className="text-xs text-warmgrey-500 font-medium">Welcome back, {adminName.split(' ')[0]}</p>
             </div>
          </div>

          <div className="flex items-center gap-6">
             <button className="relative p-2.5 bg-cream-50 rounded-full text-warmgrey-500 hover:text-burgundy-600 hover:bg-cream-100 transition-all">
                <Bell size={20} />
                <span className="absolute top-2 right-2.5 w-2 h-2 bg-status-error rounded-full border-2 border-white"></span>
             </button>
             
             <div className="flex items-center gap-3 pl-6 border-l border-cream-100">
                <div className="text-right hidden sm:block">
                   <p className="text-sm font-bold text-charcoal-900 leading-tight">{adminName}</p>
                   <p className="text-[10px] font-bold text-gold-500 uppercase tracking-widest">Business Admin</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-burgundy-100 border-2 border-burgundy-500/20 flex items-center justify-center text-burgundy-600 font-bold font-bebas text-lg shadow-sm">
                   {initials}
                </div>
             </div>
          </div>
        </header>

        {/* Content Scrollable area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-8 bg-cream-100/30">
           <Outlet />
        </main>
      </div>
    </div>
  );
};
