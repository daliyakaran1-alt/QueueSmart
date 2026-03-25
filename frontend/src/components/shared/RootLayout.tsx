import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { socketService } from '../../services/socket';
import PageLoader from './PageLoader';
import CustomCursor from './CustomCursor';

const RootLayout = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    // Listen for global admin updates and invalidate all React Query caches to instantly sync UI
    const handleUpdate = (data: any) => {
      console.log('🔄 Global update received:', data);
      queryClient.invalidateQueries();
    };

    socketService.connect();
    socketService.onGlobalUpdate(handleUpdate);

    return () => {
      socketService.offGlobalUpdate();
    };
  }, [queryClient]);

  return (
    <div className="min-h-screen bg-cream-50 text-charcoal-900 font-sans selection:bg-burgundy-500/30">
      <CustomCursor />
      <PageLoader />
      <main className="w-full min-h-screen relative z-10">
        <Outlet />
      </main>
    </div>
  );
};

export default RootLayout;
