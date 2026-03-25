import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, ShieldCheck, User, Key } from 'lucide-react';
import { api } from '../../services/api';

export const AdminAuth = () => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [errorLine, setErrorLine] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorLine('');

    try {
      if (mode === 'register') {
         const { data } = await api.post('/auth/register', {
            name: formData.name,
            email: formData.email,
            password: formData.password,
            role: 'BUSINESS_ADMIN' // Default to business admin for self-reg
         });
         
         localStorage.setItem('queuesmart_token', data.token);
         localStorage.setItem('queuesmart_admin', JSON.stringify(data.user));
         navigate('/admin/dashboard');

      } else {
         const { data } = await api.post('/auth/login', {
            email: formData.email,
            password: formData.password
         });

         // Security check to ensure normal users can't use admin portal
         if (data.user.role === 'USER') {
            setErrorLine('ACCESS DENIED: Standard user credentials.');
            setIsLoading(false);
            return;
         }

         localStorage.setItem('queuesmart_token', data.token);
         localStorage.setItem('queuesmart_admin', JSON.stringify(data.user));

         if (data.user.role === 'SUPER_ADMIN') {
            navigate('/admin/super/dashboard');
         } else {
            navigate('/admin/dashboard');
         }
      }
    } catch (err: any) {
      setErrorLine(err.response?.data?.error || 'Authentication Failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#E6DED3] relative overflow-hidden">
      {/* Heavy vignette edges for strict command-center feel */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_rgba(15,15,15,0.4)_120%)] pointer-events-none"></div>
      
      {/* Background secure pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-multiply" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M20 20.5V18H0v-2h20v-2H0v-2h20v-2H0V8h20V6H0V4h20V2H0V0h22v20h2V0h2v20h2V0h2v20h2V0h2v20h2V0h2v20h2v2H20v-1.5zM0 20h2v20H0V20zm4 0h2v20H4V20zm4 0h2v20H8V20zm4 0h2v20h-2V20zm4 0h2v20h-2V20zm4 4h20v2H20v-2zm0 4h20v2H20v-2zm0 4h20v2H20v-2zm0 4h20v2H20v-2z' fill='%232C2C2C' fill-opacity='1' fill-rule='evenodd'/%3E%3C/svg%3E")`,
      }}></div>

      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-8 relative z-10"
      >
         <div className="flex flex-col items-center justify-center">
            <Link to="/" className="font-playfair text-4xl font-bold text-burgundy-700 flex items-center gap-3 drop-shadow-sm">
               <ShieldCheck size={40} className="text-charcoal-900" />
               Queue<span className="text-charcoal-900 italic font-light">Smart</span> Admin
            </Link>
         </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="w-full max-w-md bg-[#FAF8F5] border border-stone-300/50 p-10 rounded-2xl shadow-2xl relative z-10"
      >
        <div className="text-center mb-6">
          <h2 className="text-2xl font-playfair font-bold text-charcoal-900 mb-2">Secure Gateway</h2>
          <p className="text-sm text-stone-500 font-sans tracking-wide">
             {mode === 'login' ? 'AUTHORIZED PERSONNEL ONLY' : 'NEW COMMANDER REGISTRATION'}
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex bg-stone-200/50 p-1 rounded-xl mb-8">
           <button onClick={() => setMode('login')} className={`flex-1 py-2 text-sm font-bold tracking-widest uppercase transition-all rounded-lg ${mode === 'login' ? 'bg-white shadow-sm text-charcoal-900' : 'text-stone-500 hover:text-charcoal-900'}`}>
              Login
           </button>
           <button onClick={() => setMode('register')} className={`flex-1 py-2 text-sm font-bold tracking-widest uppercase transition-all rounded-lg ${mode === 'register' ? 'bg-white shadow-sm text-charcoal-900' : 'text-stone-500 hover:text-charcoal-900'}`}>
              Register
           </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
           
          <AnimatePresence mode="wait">
             {mode === 'register' && (
                <motion.div key="reg" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-5">
                   <div className="relative group">
                     <User className="absolute left-4 top-3.5 text-stone-400 group-focus-within:text-charcoal-900 transition-colors" size={20} />
                     <input type="text" placeholder="Full Commander Name" required className="w-full bg-white border-2 border-stone-200 focus:border-charcoal-900 px-4 py-3 pl-12 rounded-xl focus:outline-none transition-colors font-sans text-charcoal-900 shadow-sm" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                   </div>
                </motion.div>
             )}
          </AnimatePresence>

          <div className="relative group">
            <Mail className="absolute left-4 top-3.5 text-stone-400 group-focus-within:text-charcoal-900 transition-colors" size={20} />
            <input type="email" placeholder="Admin Email" className="w-full bg-white border-2 border-stone-200 focus:border-charcoal-900 px-4 py-3 pl-12 rounded-xl focus:outline-none transition-colors font-sans text-charcoal-900 shadow-sm" required value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
          </div>

          <div className="relative group">
            <Lock className="absolute left-4 top-3.5 text-stone-400 group-focus-within:text-charcoal-900 transition-colors" size={20} />
            <input type="password" placeholder="Passphrase" className="w-full bg-white border-2 border-stone-200 focus:border-charcoal-900 px-4 py-3 pl-12 rounded-xl focus:outline-none transition-colors font-sans text-charcoal-900 shadow-sm" required value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
          </div>

          <AnimatePresence>
            {errorLine && (
               <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="text-red-500 text-sm font-bold text-center uppercase tracking-widest pt-2">
                  {errorLine}
               </motion.div>
            )}
          </AnimatePresence>

          <div className="pt-2">
             <button type="submit" disabled={isLoading} className="w-full bg-charcoal-900 hover:bg-black text-white px-6 py-4 rounded-xl font-medium tracking-widest uppercase text-sm transition-all duration-300 flex justify-center items-center shadow-md disabled:opacity-70">
               {isLoading ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full" /> : (mode === 'login' ? 'Authenticate' : 'Establish Link')}
             </button>
          </div>
        </form>

      </motion.div>
    </div>
  );
};
