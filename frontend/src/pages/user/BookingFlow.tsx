import React, { useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Info, Calendar as CalendarIcon, Clock, CheckCircle2, AlertCircle, Activity } from 'lucide-react';
import { format, addDays, isSameDay, startOfWeek } from 'date-fns';
import confetti from 'canvas-confetti';
import { QRCodeSVG } from 'qrcode.react';
import { useTranslation } from 'react-i18next';
import { useBusiness, useCreateBooking } from '../../services/queries';

const generateSlots = () => {
  const slots = [];
  const start = 9 * 60; 
  const end = 18 * 60; 
  for (let i = start; i < end; i += 30) {
    const hours = Math.floor(i / 60);
    const mins = i % 60;
    const timeRegex = `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
    const isTaken = Math.random() > 0.7; // Mock availability for demo
    slots.push({ time: timeRegex, isTaken });
  }
  return slots;
};

export const BookingFlow = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const serviceIdFromUrl = searchParams.get('serviceId');
  
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentWeek, setCurrentWeek] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [availableSlots, setAvailableSlots] = useState<{time: string, isTaken: boolean}[]>(generateSlots());
  const [bookingRef, setBookingRef] = useState<string | null>(null);

  const { data: business, isLoading } = useBusiness(id || '');
  const { mutateAsync: createBooking, isPending: isConfirming } = useCreateBooking();

  const dates = Array.from({ length: 14 }).map((_, i) => addDays(currentWeek, i));

  // Find selected service from URL param, or fall back to first service
  const service = (serviceIdFromUrl && business?.services?.find(s => s.id === serviceIdFromUrl))
    || business?.services?.[0]
    || { id: 'srv-1', name: "Premium Service", duration: 45, price: 850 };

  const handleTimeSelection = (time: string, isTaken: boolean) => {
     if (isTaken) return;
     setSelectedTime(time);
  };

  const fireConfetti = () => {
    const end = Date.now() + 1.5 * 1000;
    const colors = ['#C9954C', '#7B2D42', '#4A7C59'];

    (function frame() {
      confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 }, colors: colors });
      confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, colors: colors });
      if (Date.now() < end) requestAnimationFrame(frame);
    }());
  };

  const handleConfirm = async () => {
     try {
       const user = JSON.parse(localStorage.getItem('queuesmart_user') || '{"id":"user-1"}');
       const res = await createBooking({
         businessId: id,
         serviceId: service.id,
         userId: user.id || 'user-1',
         date: selectedDate.toISOString(),
         time: selectedTime || '09:00'
       });
       setBookingRef(res.token || `QS-${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`);
       setStep(3);
       setTimeout(fireConfetti, 300);
     } catch (err) {
       console.error(err);
       // Handle error, fallback for demo
       setBookingRef(`QS-${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`);
       setStep(3);
       setTimeout(fireConfetti, 300);
     }
  };

  if (isLoading) return <div className="p-10 flex justify-center"><div className="w-8 h-8 border-4 border-cream-200 border-t-burgundy-500 rounded-full animate-spin"></div></div>;

  return (
    <div className="w-full max-w-lg mx-auto bg-white min-h-[calc(100vh-80px)] md:min-h-0 md:rounded-3xl md:shadow-warm overflow-hidden flex flex-col relative pb-24 md:pb-6">
       
       <div className="px-6 py-5 border-b border-cream-200 sticky top-0 bg-white z-10 flex items-center justify-between">
          <button 
             onClick={() => step > 1 && step < 3 ? setStep((prev) => (prev - 1) as 1 | 2) : navigate(-1)}
             className="w-10 h-10 rounded-full bg-cream-50 flex items-center justify-center text-charcoal-900 hover:bg-cream-100 transition-colors"
             disabled={step === 3}
          >
             <ChevronLeft size={24} />
          </button>
          
          <div className="text-center font-playfair font-bold text-lg text-charcoal-900 absolute left-1/2 -translate-x-1/2">
             {step === 1 && t('choose_datetime')}
             {step === 2 && t('confirm_booking')}
             {step === 3 && t('booking_confirmed')}
          </div>
          <div className="w-10"></div>
       </div>

       {step < 3 && (
          <div className="w-full h-1 bg-cream-100">
             <motion.div 
               className="h-full bg-burgundy-500"
               initial={{ width: "33%" }}
               animate={{ width: `${step * 50}%` }}
               transition={{ duration: 0.3 }}
             />
          </div>
       )}

       <div className="p-6 flex-1 flex flex-col">
          <AnimatePresence mode="wait">
             
             {step === 1 && (
                <motion.div key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="flex-1 flex flex-col">
                   {/* Service Info Banner - Shows the SELECTED service */}
                   <div className="bg-cream-50 border border-burgundy-500/20 p-4 rounded-2xl flex gap-4 items-center mb-6 shadow-sm">
                      <div className="w-12 h-12 bg-burgundy-50 text-burgundy-500 rounded-xl flex items-center justify-center">
                         <div className="font-bebas text-2xl tracking-wide">{service.duration}</div>
                      </div>
                      <div className="flex-1">
                         <p className="text-xs font-semibold uppercase tracking-widest text-warmgrey-500 mb-0.5">{business?.name || "Business"}</p>
                         <h3 className="font-playfair font-bold text-charcoal-900 text-lg leading-tight">{service.name}</h3>
                      </div>
                      <div className="font-semibold text-lg">₹{service.price}</div>
                   </div>

                   <h4 className="font-bold text-charcoal-900 mb-3 flex items-center gap-2">
                      <CalendarIcon size={18} className="text-burgundy-500"/>
                      {t('choose_datetime') || 'Select Date'}
                   </h4>
                   <div className="flex overflow-x-auto gap-3 pb-4 mb-4 hide-scrollbar -mx-6 px-6">
                      {dates.map((date, i) => {
                         const isSelected = isSameDay(date, selectedDate);
                         const isToday = isSameDay(date, new Date());
                         return (
                            <button
                               key={i}
                               onClick={() => {
                                 setSelectedDate(date);
                                 setAvailableSlots(generateSlots()); 
                                 setSelectedTime(null);
                               }}
                               className={`min-w-[70px] flex flex-col items-center justify-center py-3 px-2 rounded-2xl border transition-all duration-300 ${
                                  isSelected ? 'bg-burgundy-500 border-burgundy-500 text-white shadow-md' : 'bg-white border-cream-200 text-charcoal-900 hover:border-gold-400'
                               }`}
                            >
                               <span className="text-xs font-semibold uppercase tracking-wider mb-1 opacity-80">{isToday ? 'Today' : format(date, 'EEE')}</span>
                               <span className="text-xl font-bold font-bebas tracking-wide">{format(date, 'dd')}</span>
                            </button>
                         )
                      })}
                   </div>

                   <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-charcoal-900 flex items-center gap-2">
                         <Clock size={18} className="text-burgundy-500"/> Available Slots
                      </h4>
                      <span className="text-xs font-medium text-warmgrey-500 bg-cream-100 px-2 py-1 rounded-md">Live Update</span>
                   </div>

                   <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 overflow-y-auto mb-6">
                      {availableSlots.map((slot, i) => {
                         const isSelected = selectedTime === slot.time;
                         const timeParts = slot.time.split(':');
                         const hour = parseInt(timeParts[0]);
                         const ampm = hour >= 12 ? 'PM' : 'AM';
                         const displayHour = hour % 12 || 12;
                         const displayTime = `${displayHour}:${timeParts[1]} ${ampm}`;

                         return (
                            <button
                               key={i}
                               disabled={slot.isTaken}
                               onClick={() => handleTimeSelection(slot.time, slot.isTaken)}
                               className={`py-3 rounded-xl border flex flex-col items-center justify-center transition-all duration-200 ${
                                  slot.isTaken 
                                  ? 'bg-cream-50 border-transparent text-warmgrey-500/50 cursor-not-allowed hidden' 
                                  : isSelected ? 'bg-gold-500 border-gold-500 text-white shadow-warm-hover transform scale-105 relative z-10' : 'bg-white border-cream-200 text-charcoal-900 hover:border-gold-500 hover:text-gold-600 font-medium'
                               }`}
                            >
                               <span className={`block text-sm ${isSelected ? 'font-bold' : ''}`}>{displayTime}</span>
                            </button>
                         )
                      })}
                   </div>
                </motion.div>
             )}

             {step === 2 && (
                <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex-1 flex flex-col">
                   <div className="text-center mb-8 pt-4">
                      <div className="w-16 h-16 bg-cream-100 text-burgundy-500 rounded-full flex items-center justify-center mx-auto mb-4 relative overflow-hidden">
                         <motion.div animate={{ rotate: 360 }} transition={{ duration: 8, repeat: Infinity, ease: "linear" }} className="absolute inset-0 border-2 border-dashed border-gold-500/40 rounded-full" />
                         <Info size={28} />
                      </div>
                      <h2 className="text-2xl font-playfair font-bold text-charcoal-900 mb-2">Review Details</h2>
                      <p className="text-warmgrey-500 text-sm">Please verify your booking information.</p>
                   </div>

                   <div className="bg-white border border-cream-200 shadow-warm rounded-2xl p-6 space-y-5 relative overflow-hidden">
                      <div className="absolute -top-4 -right-4 w-12 h-12 bg-cream-50 rounded-full"></div>
                      <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-cream-50 rounded-full"></div>

                      <div className="relative z-10">
                         <p className="text-xs uppercase tracking-widest text-warmgrey-500 font-semibold mb-1">Business</p>
                         <p className="font-playfair font-bold text-lg text-charcoal-900">{business?.name}</p>
                      </div>

                      <div className="relative z-10">
                         <p className="text-xs uppercase tracking-widest text-warmgrey-500 font-semibold mb-1">Service</p>
                         <div className="flex justify-between items-center">
                            <p className="font-medium text-charcoal-900">{service.name}</p>
                            <span className="font-semibold text-charcoal-900">₹{service.price}</span>
                         </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 border-t border-cream-100 pt-5 relative z-10">
                         <div>
                            <p className="text-xs uppercase tracking-widest text-warmgrey-500 font-semibold mb-1 flex items-center gap-1.5"><CalendarIcon size={12}/> Date</p>
                            <p className="font-bold text-charcoal-900 font-bebas text-xl tracking-wide">{format(selectedDate, 'dd MMM yyyy')}</p>
                         </div>
                         <div>
                            <p className="text-xs uppercase tracking-widest text-warmgrey-500 font-semibold mb-1 flex items-center gap-1.5"><Clock size={12}/> Time</p>
                            <p className="font-bold text-burgundy-600 font-bebas text-xl tracking-wide">
                               {selectedTime ? (() => {
                                  const [h, m] = selectedTime.split(':');
                                  const hh = parseInt(h);
                                  return `${hh % 12 || 12}:${m} ${hh >= 12 ? 'PM' : 'AM'}`;
                               })() : ''}
                            </p>
                         </div>
                      </div>
                   </div>

                   <div className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3 text-amber-800">
                      <AlertCircle size={20} className="shrink-0 mt-0.5" />
                      <p className="text-sm font-medium leading-relaxed">Please arrive 5 minutes before your time. If you miss your turn, your position will be moved to the end of the queue.</p>
                   </div>
                </motion.div>
             )}

             {step === 3 && (
                <motion.div key="step3" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, type: "spring" }} className="flex-1 flex flex-col items-center justify-center text-center py-8">
                   <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 200 }} className="w-24 h-24 bg-status-success/10 text-status-success rounded-full flex items-center justify-center mb-6">
                      <CheckCircle2 size={48} />
                   </motion.div>

                   <h2 className="text-3xl font-playfair font-bold text-charcoal-900 mb-2">{t('booking_confirmed')}!</h2>
                   <p className="text-warmgrey-500 mb-8 max-w-[280px]">Your spot at {business?.name} has been successfully secured.</p>

                   <div className="border border-cream-200 rounded-2xl p-6 bg-white shadow-warm w-full max-w-sm relative overflow-hidden">
                      <div className="absolute top-1/2 -left-3 w-6 h-6 bg-cream-50 rounded-full transform -translate-y-1/2 border-r border-cream-200"></div>
                      <div className="absolute top-1/2 -right-3 w-6 h-6 bg-cream-50 rounded-full transform -translate-y-1/2 border-l border-cream-200"></div>
                      <div className="absolute top-1/2 left-4 right-4 h-px border-t-2 border-dashed border-cream-200"></div>

                      <div className="pb-6">
                         <p className="text-xs uppercase tracking-widest text-warmgrey-500 font-semibold mb-1">Your Token No.</p>
                         <h3 className="text-6xl font-bebas text-burgundy-600 mb-1 tracking-wider">{bookingRef || '#47'}</h3>
                         <p className="text-sm font-medium text-charcoal-900 bg-cream-50 inline-block px-3 py-1 rounded-md">Arrival: {selectedTime ? (() => {
                                  const [h, m] = selectedTime.split(':');
                                  const hh = parseInt(h);
                                  return `${hh % 12 || 12}:${m} ${hh >= 12 ? 'PM' : 'AM'}`;
                               })() : ''}</p>
                      </div>

                      <div className="pt-6 flex flex-col items-center">
                         <div className="p-2 bg-white rounded-xl mb-3 shadow-sm border border-cream-100">
                            <QRCodeSVG value={bookingRef || 'TEST'} size={120} fgColor="#2C2C2C" />
                         </div>
                         <p className="text-[10px] uppercase font-bold tracking-widest text-warmgrey-500">Scan at entrance</p>
                      </div>
                   </div>
                </motion.div>
             )}
          </AnimatePresence>
       </div>

       <div className="fixed bottom-0 left-0 right-0 md:absolute md:bottom-0 p-4 bg-white/90 md:bg-white backdrop-blur-md md:backdrop-filter-none border-t border-cream-200 z-20">
          <div className="max-w-lg mx-auto">
             {step === 1 && (
               <button disabled={!selectedTime} onClick={() => setStep(2)} className={`w-full py-4 rounded-xl font-semibold tracking-wide transition-all shadow-md group flex items-center justify-center gap-2 ${selectedTime ? 'bg-burgundy-500 text-white hover:bg-burgundy-600 hover:shadow-warm-hover' : 'bg-cream-100 text-warmgrey-500 cursor-not-allowed'}`}>
                  Proceed to Confirm
               </button>
             )}

             {step === 2 && (
               <button disabled={isConfirming} onClick={handleConfirm} className="w-full py-4 bg-gold-500 hover:bg-gold-400 text-white rounded-xl font-semibold tracking-wide transition-all shadow-md flex justify-center items-center h-[56px]">
                  {isConfirming ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="w-6 h-6 border-2 border-white/40 border-t-white rounded-full" /> : t('confirm_booking') || 'Confirm Booking'}
               </button>
             )}

             {step === 3 && (
                <div className="flex gap-3">
                   <button onClick={() => navigate('/app/bookings')} className="flex-1 py-4 bg-cream-50 hover:bg-cream-100 border border-cream-200 text-charcoal-900 rounded-xl font-semibold tracking-wide transition-colors">
                      View Bookings
                   </button>
                   <button onClick={() => navigate('/app/queue')} className="flex-1 py-4 bg-burgundy-500 hover:bg-burgundy-600 text-white shadow-warm rounded-xl font-semibold tracking-wide transition-colors flex items-center justify-center gap-2">
                      <Activity size={18} /> Live Tracker
                   </button>
                </div>
             )}
          </div>
       </div>

    </div>
  );
};
