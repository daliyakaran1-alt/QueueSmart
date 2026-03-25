import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Mail, Lock, User, Phone, Image as ImageIcon, CheckCircle, ArrowLeft, Camera } from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';
import { api } from '../../services/api';

// --- Reusable Floating Input Component ---
const FloatingInput = ({ 
  icon: Icon, label, type, value, onChange, error, required 
}: { 
  icon: any, label: string, type: string, value: string, onChange: (e: any) => void, error?: string, required?: boolean 
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const isActive = isFocused || value.length > 0;

  return (
    <div className="relative mb-6">
      <div className={`relative flex items-center border-b-2 transition-colors duration-300 bg-cream-100/30 rounded-t-xl overflow-hidden
        ${error ? 'border-red-400' : isFocused ? 'border-gold-500' : 'border-warmgrey-500/20'}`}>
        <div className="absolute left-4 z-10">
          <Icon size={20} className={`transition-colors duration-300 ${error ? 'text-red-400' : isFocused ? 'text-gold-500' : 'text-warmgrey-500'}`} />
        </div>
        
        <input
          type={type}
          value={value}
          onChange={onChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          required={required}
          className="w-full pt-6 pb-2 pl-12 pr-4 bg-transparent outline-none text-charcoal-900 font-sans z-10"
        />
        
        <label className={`absolute left-12 transition-all duration-300 pointer-events-none z-0 
          ${isActive ? 'top-1.5 text-xs text-warmgrey-500' : 'top-4 text-base text-warmgrey-500/80'}`}>
          {label} {required && '*'}
        </label>
      </div>
      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="text-red-500 text-xs mt-1 absolute -bottom-5 left-2">
            {error}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- OTP Input Component ---
const OTPInput = ({ value, onChange }: { value: string, onChange: (v: string) => void }) => {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const val = e.target.value;
    if (/[^0-9]/.test(val)) return;
    
    const newVal = value.split('');
    newVal[index] = val;
    onChange(newVal.join(''));

    if (val && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && !value[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  return (
    <div className="flex justify-between gap-2 mb-8">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <input
          key={i}
          ref={el => { inputs.current[i] = el; }}
          type="text"
          maxLength={1}
          value={value[i] || ''}
          onChange={(e) => handleChange(e, i)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          className="w-12 h-14 text-center text-2xl font-bebas bg-cream-50 border-2 border-cream-200 rounded-xl focus:border-gold-500 focus:outline-none transition-colors"
        />
      ))}
    </div>
  );
};


export const UserAuth = ({ mode = 'login' }: { mode?: 'login' | 'register' }) => {
  // flowState: login | register | welcome | forgot_email | forgot_otp | forgot_new | forgot_success
  const [flowState, setFlowState] = useState<string>(mode);
  
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '' });
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  
  const [otp, setOtp] = useState('');
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const navigate = useNavigate();

  // --- Validate Form inline gently ---
  const validateField = (field: string, value: string) => {
    const newErrors = { ...errors };
    if (field === 'email') {
      if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) newErrors.email = 'Please enter a valid email';
      else delete newErrors.email;
    }
    if (field === 'password') {
      if (value && value.length < 6) newErrors.password = 'Password must be at least 6 characters';
      else delete newErrors.password;
    }
    setErrors(newErrors);
  };

  const handleChange = (field: keyof typeof formData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [field]: e.target.value });
    validateField(field, e.target.value);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPhotoUrl(url);
    }
  };

  const handleMainSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.keys(errors).length > 0) return;
    
    setIsLoading(true);
    try {
      if (flowState === 'login') {
        const { data } = await api.post('/auth/login', { email: formData.email, password: formData.password });
        localStorage.setItem('queuesmart_token', data.token);
        localStorage.setItem('queuesmart_user', JSON.stringify(data.user));
        navigate('/app');
      } else if (flowState === 'register') {
        const { data } = await api.post('/auth/register', { 
           name: formData.name, 
           email: formData.email, 
           password: formData.password,
           phone: formData.phone 
        });
        localStorage.setItem('queuesmart_token', data.token);
        localStorage.setItem('queuesmart_user', JSON.stringify(data.user));
        
        // Show Welcome Animation instead of instant navigate
        setFlowState('welcome');
        setTimeout(() => {
          navigate('/app');
        }, 2500);
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Authentication failed. Please try again.';
      setErrors({ global: msg });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleAuthClick = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setIsGoogleLoading(true);
      try {
        const { data } = await api.post('/auth/google', { access_token: tokenResponse.access_token });
        localStorage.setItem('queuesmart_token', data.token);
        localStorage.setItem('queuesmart_user', JSON.stringify(data.user));
        
        if (flowState === 'register') {
          setFlowState('welcome');
          setTimeout(() => navigate('/app'), 2500);
        } else {
          navigate('/app');
        }
      } catch (err: any) {
        const msg = err.response?.data?.error || err.response?.data?.message || 'Google Auth failed. Please try again.';
        setErrors({ global: msg });
      } finally {
        setIsGoogleLoading(false);
      }
    },
    onError: () => {
      setErrors({ global: 'Google Login was cancelled or failed.' });
    }
  });

  const handleGoogleAuth = (e: React.MouseEvent) => {
    e.preventDefault();
    handleGoogleAuthClick();
  };

  const handleForgotFlow = (e: React.FormEvent) => {
     e.preventDefault();
     setIsLoading(true);
     setTimeout(() => {
        setIsLoading(false);
        if (flowState === 'forgot_email') setFlowState('forgot_otp');
        else if (flowState === 'forgot_otp') setFlowState('forgot_new');
        else if (flowState === 'forgot_new') setFlowState('forgot_success');
     }, 1000);
  };

  // Render Left Panel
  const renderLeftPanel = () => (
    <div className="hidden lg:flex w-1/2 bg-burgundy-500 relative overflow-hidden items-center justify-center p-12">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M54.627 0l.83.83-1.66 1.66L54.628 2.5l-2.076-2.076 1.66-1.66.415.415zM27.5 38.5v-10h5v10h-5zm0-25v-10h5v10h-5z\' fill=\'%23FFFFFF\' fill-opacity=\'0.05\' fill-rule=\'evenodd\'/%3E%3C/svg%3E')] mix-blend-overlay"></div>
      
      <div className="relative z-10 w-full max-w-md">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <h2 className="text-4xl font-playfair font-bold text-cream-50 mb-6">Skip the line.<br/>Own your time.</h2>
          <p className="text-cream-100/80 font-sans text-lg mb-12">Join millions of users who book their spots in advance and arrive exactly when it's their turn.</p>
        </motion.div>

        {/* Floating UI Cards Ambient Animation */}
        <div className="relative h-64 w-full perspectives-1000">
          <motion.div 
            animate={{ y: [0, -10, 0], rotateY: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="absolute top-0 left-0 w-64 bg-cream-200/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl shadow-2xl"
          >
            <div className="flex justify-between items-center mb-2">
               <div className="w-10 h-10 bg-white/20 rounded-full"></div>
               <div className="text-gold-400 font-bebas text-xl">#42</div>
            </div>
            <div className="w-3/4 h-4 bg-white/20 rounded mb-2"></div>
            <div className="w-1/2 h-3 bg-white/10 rounded"></div>
          </motion.div>

          <motion.div 
            animate={{ y: [0, 15, 0], rotateY: [0, -5, 0] }}
            transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
            className="absolute top-24 right-0 w-72 bg-cream-50 text-charcoal-900 p-5 rounded-2xl shadow-xl"
          >
             <div className="flex items-center gap-4 mb-3">
               <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center font-bebas text-xl">05</div>
               <div>
                 <p className="font-semibold text-sm">Mins Remaining</p>
                 <p className="text-xs text-warmgrey-500">You're almost next!</p>
               </div>
             </div>
             <div className="w-full bg-cream-100 rounded-full h-1.5 overflow-hidden">
               <div className="bg-emerald-500 w-5/6 h-full rounded-full"></div>
             </div>
          </motion.div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full flex bg-cream-50">
      {renderLeftPanel()}
      
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative overflow-y-auto hide-scrollbar">
         <Link to="/" className="absolute top-8 left-8 lg:hidden font-playfair text-2xl font-bold text-burgundy-500 z-50">
            Queue<span className="text-gold-500 italic font-light">Smart</span>
         </Link>

         <div className="w-full max-w-md my-auto">
            <AnimatePresence mode="wait">
               
              {/* --- LOGIN & REGISTER --- */}
              {(flowState === 'login' || flowState === 'register') && (
                <motion.div
                  key="auth"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.4 }}
                  className="glass-card p-8 sm:p-10 w-full"
                >
                  <h1 className="text-3xl font-playfair font-bold text-charcoal-900 mb-2">
                    {flowState === 'login' ? 'Welcome Back' : 'Create Account'}
                  </h1>
                  <p className="text-warmgrey-500 mb-8">
                    {flowState === 'login' ? 'Enter your details to access your bookings.' : 'Join QueueSmart to save your time.'}
                  </p>

                  <AnimatePresence>
                    {errors.global && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mb-4 text-sm text-red-500 bg-red-50 p-3 rounded-lg border border-red-100">
                        {errors.global}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <form onSubmit={handleMainSubmit} className="space-y-2">
                    {flowState === 'register' && (
                      <>
                        {/* Profile Photo Upload */}
                        <div className="flex items-center gap-4 mb-6">
                           <div className="relative w-16 h-16 rounded-full bg-cream-200 border-2 border-dashed border-warmgrey-500/30 flex items-center justify-center overflow-hidden group">
                              {photoUrl ? (
                                <img src={photoUrl} alt="Preview" className="w-full h-full object-cover" />
                              ) : (
                                <ImageIcon className="text-warmgrey-500/50 w-6 h-6" />
                              )}
                              <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                 <Camera className="text-white w-5 h-5" />
                                 <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                              </label>
                           </div>
                           <div className="text-sm">
                              <p className="font-semibold text-charcoal-900">Profile Photo</p>
                              <p className="text-warmgrey-500 text-xs">Optional, but helpful for staff.</p>
                           </div>
                        </div>

                        <FloatingInput icon={User} label="Full Name" type="text" value={formData.name} onChange={handleChange('name')} required />
                        <FloatingInput icon={Phone} label="Phone Number" type="tel" value={formData.phone} onChange={handleChange('phone')} required />
                      </>
                    )}

                    <FloatingInput icon={Mail} label="Email Address" type="email" value={formData.email} onChange={handleChange('email')} error={errors.email} required/>
                    <FloatingInput icon={Lock} label="Password" type="password" value={formData.password} onChange={handleChange('password')} error={errors.password} required/>

                    {flowState === 'login' && (
                      <div className="flex justify-end pt-2 pb-4">
                        <button type="button" onClick={() => setFlowState('forgot_email')} className="text-sm text-gold-500 hover:text-gold-400 font-medium transition-colors">
                          Forgot password?
                        </button>
                      </div>
                    )}
                    
                    {flowState === 'register' && <div className="h-4"></div>}

                    <button type="submit" disabled={isLoading} className="btn-primary w-full flex justify-center items-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed">
                      {isLoading ? (
                         <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"/>
                      ) : (
                        <>{flowState === 'login' ? 'Sign In' : 'Create Account'} <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></>
                      )}
                    </button>

                    <div className="h-4"></div>
                  </form>

                  <div className="flex items-center gap-4 my-6">
                    <div className="h-px bg-warmgrey-500/20 flex-1"></div>
                    <span className="text-sm font-medium text-warmgrey-500">OR</span>
                    <div className="h-px bg-warmgrey-500/20 flex-1"></div>
                  </div>

                  <button 
                    type="button" 
                    onClick={handleGoogleAuth}
                    disabled={isGoogleLoading || isLoading} 
                    className="w-full border-2 border-warmgrey-500/20 hover:border-warmgrey-500/40 bg-white text-charcoal-900 font-semibold rounded-xl py-3 px-4 flex items-center justify-center gap-3 transition-colors mb-4 disabled:opacity-70"
                  >
                    {isGoogleLoading ? (
                      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="w-5 h-5 border-2 border-warmgrey-500/30 border-t-warmgrey-500 rounded-full"/>
                    ) : (
                      <>
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                        </svg>
                        Continue with Google
                      </>
                    )}
                  </button>

                  <p className="text-center mt-6 text-warmgrey-500">
                    {flowState === 'login' ? "Don't have an account? " : "Already have an account? "}
                    <button onClick={() => { setErrors({}); setFlowState(flowState === 'login' ? 'register' : 'login'); }} className="text-burgundy-500 font-semibold hover:text-burgundy-600 transition-colors">
                      {flowState === 'login' ? 'Sign up' : 'Log in'}
                    </button>
                  </p>
                </motion.div>
              )}

              {/* --- WELCOME ANIMATION --- */}
              {flowState === 'welcome' && (
                <motion.div key="welcome" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-12 text-center flex flex-col items-center">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, delay: 0.2 }} className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mb-6 text-emerald-500">
                     <CheckCircle size={48} />
                  </motion.div>
                  <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="text-3xl font-playfair font-bold text-charcoal-900 mb-2">
                     Welcome to QueueSmart
                  </motion.h2>
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="text-warmgrey-500">
                     Your account has been created. Preparing your dashboard...
                  </motion.p>
                </motion.div>
              )}

              {/* --- FORGOT PASSWORD FLOWS --- */}
              {(flowState === 'forgot_email' || flowState === 'forgot_otp' || flowState === 'forgot_new') && (
                 <motion.div key="forgot" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="glass-card p-8 sm:p-10 w-full">
                    <button onClick={() => setFlowState('login')} className="flex items-center gap-2 text-warmgrey-500 hover:text-charcoal-900 transition-colors mb-6 text-sm font-medium">
                       <ArrowLeft size={16} /> Back to login
                    </button>
                    <h1 className="text-3xl font-playfair font-bold text-charcoal-900 mb-2">
                       {flowState === 'forgot_email' ? 'Forgot Password' : flowState === 'forgot_otp' ? 'Check your email' : 'Set new password'}
                    </h1>
                    <p className="text-warmgrey-500 mb-8">
                       {flowState === 'forgot_email' ? "Enter your email address and we'll send you a 6-digit verification code." : 
                        flowState === 'forgot_otp' ? `We sent a code to ${formData.email || 'your email'}.` :
                        "Create a strong, secure password for your account."}
                    </p>

                    <form onSubmit={handleForgotFlow} className="space-y-6">
                       {flowState === 'forgot_email' && (
                          <FloatingInput icon={Mail} label="Email Address" type="email" value={formData.email} onChange={handleChange('email')} required/>
                       )}
                       {flowState === 'forgot_otp' && (
                          <OTPInput value={otp} onChange={setOtp} />
                       )}
                       {flowState === 'forgot_new' && (
                          <FloatingInput icon={Lock} label="New Password" type="password" value={formData.password} onChange={handleChange('password')} error={errors.password} required/>
                       )}

                       <button type="submit" disabled={isLoading || (flowState === 'forgot_otp' && otp.length < 6)} className="btn-primary w-full flex justify-center items-center gap-2 group disabled:opacity-70">
                         {isLoading ? (
                            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"/>
                         ) : (
                            <>{flowState === 'forgot_email' ? 'Send Code' : flowState === 'forgot_otp' ? 'Verify Code' : 'Update Password'}</>
                         )}
                       </button>
                    </form>
                 </motion.div>
              )}

              {flowState === 'forgot_success' && (
                 <motion.div key="forgot_success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-12 text-center flex flex-col items-center">
                  <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-6 text-emerald-500">
                     <CheckCircle size={40} />
                  </div>
                  <h2 className="text-2xl font-playfair font-bold text-charcoal-900 mb-2">Password Updated</h2>
                  <p className="text-warmgrey-500 mb-8">You can now securely log in with your new credentials.</p>
                  <button onClick={() => setFlowState('login')} className="btn-primary w-full text-center">Return to Login</button>
                 </motion.div>
              )}

            </AnimatePresence>
         </div>
      </div>
    </div>
  );
};
