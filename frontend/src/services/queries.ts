import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './api';
import type { Business, Booking, QueueEntry, User, Notification } from '../types';

export const useBusinesses = (category?: string) => {
  return useQuery({
    queryKey: ['businesses', category],
    queryFn: async () => {
      const { data } = await api.get<Business[]>('/businesses', {
        params: { category: category === 'all' ? undefined : category }
      });
      return data;
    }
  });
};

export const useBusiness = (id: string) => {
  return useQuery({
    queryKey: ['business', id],
    queryFn: async () => {
      const { data } = await api.get<Business>(`/businesses/${id}`);
      return data;
    },
    enabled: !!id
  });
};
export const useAdminBusiness = (ownerId: string) => {
  return useQuery({
    queryKey: ['business', 'admin', ownerId],
    queryFn: async () => {
      const { data } = await api.get<Business[]>('/businesses', {
        params: { ownerId }
      });
      return data[0] || null;
    },
    enabled: !!ownerId
  });
};
export const useBusinessBookings = (businessId: string) => {
  return useQuery({
    queryKey: ['bookings', 'business', businessId],
    queryFn: async () => {
      const { data } = await api.get<Booking[]>(`/bookings/business/${businessId}`);
      return data;
    },
    enabled: !!businessId
  });
};

export const useMyBookings = (userId: string) => {
  return useQuery({
    queryKey: ['bookings', 'my', userId],
    queryFn: async () => {
      const { data } = await api.get<Booking[]>(`/bookings/my/${userId}`);
      return data;
    },
    enabled: !!userId
  });
};

export const useQueue = (businessId: string) => {
  return useQuery({
    queryKey: ['queue', businessId],
    queryFn: async () => {
      const { data } = await api.get<{ currentlyServing: QueueEntry, waiting: QueueEntry[], total: number }>(`/queue/${businessId}`);
      return data;
    },
    enabled: !!businessId
  });
};

export const useCreateBooking = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookingData: Partial<Booking>) => {
      const { data } = await api.post<Booking>('/bookings', bookingData);
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['queue', data.businessId] });
    }
  });
};

export const useCancelBooking = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookingId: string) => {
      const { data } = await api.patch<Booking>(`/bookings/${bookingId}/cancel`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['queue'] });
    }
  });
};

export const useNotifications = (userId: string) => {
  return useQuery({
    queryKey: ['notifications', userId],
    queryFn: async () => {
      const { data } = await api.get<Notification[]>(`/notifications/${userId}`);
      return data;
    },
    enabled: !!userId
  });
};

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.patch(`/notifications/${id}/read`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    }
  });
};

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) => {
      const { data } = await api.patch(`/notifications/read-all/${userId}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    }
  });
};
