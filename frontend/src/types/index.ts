export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'USER' | 'BUSINESS_ADMIN' | 'SUPER_ADMIN';
  profileImage?: string;
}

export interface Service {
  id: string;
  name: string;
  duration: number;
  price: number;
  businessId: string;
}

export interface Business {
  id: string;
  name: string;
  category: string;
  address: string;
  description?: string;
  phone?: string;
  website?: string;
  verified: boolean;
  images: string; // JSON string array
  services?: Service[];
  _count?: {
    bookings: number;
  };
}

export interface QueueEntry {
  id: string;
  businessId: string;
  bookingId: string;
  position: number;
  status: 'WAITING' | 'SERVING' | 'SERVED' | 'SKIPPED';
  joinedAt: string;
  booking?: Booking;
}

export interface Booking {
  id: string;
  userId: string;
  businessId: string;
  serviceId: string;
  date: string;
  time: string;
  status: 'UPCOMING' | 'ACTIVE' | 'PAST' | 'CANCELLED';
  token?: string;
  qrCode?: string;
  business?: Business;
  service?: Service;
  queueEntry?: QueueEntry;
  user?: { name: string; phone: string; id: string };
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}
