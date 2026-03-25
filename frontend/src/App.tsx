import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RootLayout from './components/shared/RootLayout';
import { ToastProvider } from './components/shared/ToastProvider';
import LandingPage from './pages/landing';
import { UserAuth } from './pages/auth/UserAuth';
import { AdminAuth } from './pages/auth/AdminAuth';

// User App Components
import { UserAppLayout } from './pages/user/UserAppLayout';
import { HomeFeed } from './pages/user/HomeFeed';
import { BusinessDetail } from './pages/user/BusinessDetail';
import { BookingFlow } from './pages/user/BookingFlow';
import { MyBookings } from './pages/user/MyBookings';
import { LiveQueueTracker } from './pages/user/LiveQueueTracker';
import { UserProfile } from './pages/user/UserProfile';

// Admin Components
import { AdminLayout } from './pages/admin/AdminLayout';
import { BusinessAdminDashboard } from './pages/admin/BusinessAdminDashboard';
import { BookingsManagement } from './pages/admin/BookingsManagement';
import { ServicesConfig } from './pages/admin/ServicesConfig';
import { BusinessAnalytics } from './pages/admin/BusinessAnalytics';


import './i18n/config';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<RootLayout />}>
              {/* Public */}
              <Route path="/" element={<LandingPage />} />
              
              {/* Auth */}
              <Route path="/login" element={<UserAuth mode="login" />} />
              <Route path="/register" element={<UserAuth mode="register" />} />
              <Route path="/admin/login" element={<AdminAuth />} />
              
              {/* User App */}
              <Route path="/app" element={<UserAppLayout />}>
                 <Route index element={<HomeFeed />} />
                 <Route path="business/:id" element={<BusinessDetail />} />
                 <Route path="book/:id" element={<BookingFlow />} />
                 <Route path="bookings" element={<MyBookings />} />
                 <Route path="queue" element={<LiveQueueTracker />} />
                 <Route path="profile" element={<UserProfile />} />
              </Route>
              
              {/* Business Admin App */}
              <Route path="/admin" element={<AdminLayout />}>
                 <Route index element={<Navigate to="dashboard" replace />} />
                 <Route path="dashboard" element={<BusinessAdminDashboard />} />
                 <Route path="queue" element={<BusinessAdminDashboard />} />
                 <Route path="bookings" element={<BookingsManagement />} />
                 <Route path="services" element={<ServicesConfig />} />
                 <Route path="analytics" element={<BusinessAnalytics />} />
              </Route>



              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </QueryClientProvider>
  );
}

export default App;
