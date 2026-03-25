import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit3, Trash2, Clock, MapPin, Image as ImageIcon, Save, Settings2, Building2 } from 'lucide-react';
import { useAdminBusiness } from '../../services/queries';
import { api } from '../../services/api';

export const ServicesConfig = () => {
  const adminData = JSON.parse(localStorage.getItem('queuesmart_admin') || '{}');
  const { data: business, isLoading: isBusinessLoading, refetch } = useAdminBusiness(adminData.id);
  
  const [newService, setNewService] = useState({ name: '', duration: 30, price: 0, address: '', image: '' });
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleDelete = async (serviceId: string) => {
    if (!business) return;
    try {
      await api.delete(`/businesses/${business.id}/services/${serviceId}`);
      refetch();
    } catch (err) {
      console.error("Failed to delete", err);
    }
  };

  const handleAdd = async () => {
    if (!newService.name || !business) return;
    setIsSaving(true);
    try {
      await api.post(`/businesses/${business.id}/services`, newService);
      setNewService({ name: '', duration: 30, price: 0, address: '', image: '' });
      setShowAddForm(false);
      refetch();
    } catch (err) {
      console.error("Failed to add", err);
    } finally {
      setIsSaving(false);
    }
  };

  if (isBusinessLoading) {
     return <div className="text-warmgrey-500 animate-pulse p-6">Loading active database services...</div>;
  }

  if (!business) {
     return (
       <div className="flex flex-col items-center justify-center py-20 bg-white border border-cream-200 border-dashed rounded-2xl text-center">
         <Building2 size={48} className="text-warmgrey-300 mb-4" />
         <h3 className="text-xl font-playfair font-bold text-charcoal-900 mb-2">Business Profile Required</h3>
         <p className="text-warmgrey-500 text-sm mb-6 max-w-sm">You need to create your Business Profile first before adding services.</p>
         <a href="/admin/dashboard" className="px-6 py-3 bg-charcoal-900 text-white font-bold rounded-xl hover:bg-black transition-colors shadow-md text-sm uppercase tracking-widest">Go to Dashboard & Set Up</a>
       </div>
     );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-playfair font-bold text-charcoal-900">Services Directory</h1>
          <p className="text-sm text-warmgrey-500 uppercase tracking-widest mt-1">Live Database Linked</p>
        </div>
      </div>

      <div className="bg-white border border-cream-200 rounded-2xl p-6 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-playfair font-bold text-xl text-charcoal-900 flex items-center gap-2">
            <Settings2 size={20} className="text-burgundy-500" /> Active Services
          </h3>
          <button onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 px-4 py-2 bg-burgundy-500 text-white rounded-xl text-sm font-semibold hover:bg-burgundy-600 transition-colors shadow-md">
            <Plus size={16} /> Add Service
          </button>
        </div>

        {/* Add New Service Form */}
        <AnimatePresence>
          {showAddForm && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-6">
              <div className="bg-cream-50 border border-cream-200 p-6 rounded-xl space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input type="text" placeholder="Service name" value={newService.name} onChange={(e) => setNewService({...newService, name: e.target.value})}
                    className="bg-white border border-cream-200 px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-gold-400" />
                  
                  <div className="relative">
                    <Clock size={16} className="absolute left-4 top-3.5 text-warmgrey-500" />
                    <input type="number" placeholder="Duration (min)" value={newService.duration} onChange={(e) => setNewService({...newService, duration: parseInt(e.target.value) || 0})}
                      className="w-full bg-white border border-cream-200 pl-12 pr-4 py-3 rounded-xl text-sm focus:outline-none focus:border-gold-400" />
                  </div>
                  
                  <div className="relative">
                    <span className="absolute left-4 top-3.5 text-warmgrey-500 font-bold">₹</span>
                    <input type="number" placeholder="Price" value={newService.price} onChange={(e) => setNewService({...newService, price: parseInt(e.target.value) || 0})}
                      className="w-full bg-white border border-cream-200 pl-10 pr-4 py-3 rounded-xl text-sm focus:outline-none focus:border-gold-400" />
                  </div>

                  <div className="relative sm:col-span-2">
                    <MapPin size={16} className="absolute left-4 top-3.5 text-warmgrey-500" />
                    <input type="text" placeholder="Service specific address (Optional)" value={newService.address} onChange={(e) => setNewService({...newService, address: e.target.value})}
                      className="w-full bg-white border border-cream-200 pl-12 pr-4 py-3 rounded-xl text-sm focus:outline-none focus:border-gold-400" />
                  </div>

                  <div className="relative">
                    <ImageIcon size={16} className="absolute left-4 top-3.5 text-warmgrey-500" />
                    <input type="text" placeholder="Image URL (Optional)" value={newService.image} onChange={(e) => setNewService({...newService, image: e.target.value})}
                      className="w-full bg-white border border-cream-200 pl-12 pr-4 py-3 rounded-xl text-sm focus:outline-none focus:border-gold-400" />
                  </div>
                </div>
                
                <div className="flex justify-end gap-3 pt-2">
                  <button onClick={() => setShowAddForm(false)} className="px-5 py-2.5 bg-white border border-cream-200 text-warmgrey-500 rounded-xl text-sm font-medium hover:bg-cream-50">Cancel</button>
                  <button onClick={handleAdd} disabled={isSaving} className="px-5 py-2.5 bg-status-success text-white rounded-xl text-sm font-bold shadow-sm hover:brightness-110 disabled:opacity-50">
                     {isSaving ? 'Saving...' : <><Save size={16} className="inline mr-2" /> Commit to Database</>}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Services Grid connected to REAL DB */}
        <div className="space-y-4">
          {business.services && business.services.length > 0 ? business.services.map((service: any) => (
            <div key={service.id} className="flex flex-col sm:flex-row items-center justify-between p-5 bg-cream-50/50 border border-cream-100 rounded-xl group hover:border-gold-400 hover:shadow-warm transition-all">
              
              <div className="flex items-center gap-4 w-full sm:w-auto mb-4 sm:mb-0">
                 {service.image ? (
                    <img src={service.image} alt={service.name} className="w-16 h-16 rounded-xl object-cover border border-cream-200 shadow-sm" />
                 ) : (
                    <div className="w-16 h-16 rounded-xl bg-cream-100 border border-cream-200 flex items-center justify-center text-warmgrey-500">
                       <ImageIcon size={24} />
                    </div>
                 )}
                 <div className="flex-1">
                   <h4 className="font-bold text-lg text-charcoal-900">{service.name}</h4>
                   <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-warmgrey-500 font-medium">
                     <span className="flex items-center gap-1"><Clock size={12} className="text-burgundy-500" /> {service.duration} mins</span>
                     <span className="flex items-center gap-1 font-bold text-emerald-600">₹{service.price.toLocaleString()}</span>
                     {service.address && <span className="flex items-center gap-1 bg-white px-2 py-0.5 rounded border border-cream-200"><MapPin size={10}/> {service.address}</span>}
                   </div>
                 </div>
              </div>

              <div className="flex gap-2 w-full sm:w-auto justify-end sm:opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => handleDelete(service.id)} className="px-4 py-2 text-status-error bg-red-50 hover:bg-red-100 border border-red-100 rounded-xl transition-colors font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                   <Trash2 size={14} /> Remove
                </button>
              </div>
            </div>
          )) : (
             <div className="text-center py-10 bg-cream-50 border border-dashed border-cream-200 rounded-2xl text-warmgrey-500">
                Data missing. Add your first live service to populate the database.
             </div>
          )}
        </div>
      </div>
    </div>
  );
};
